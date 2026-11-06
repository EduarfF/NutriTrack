"use server";

import { ForbiddenError, ValidationError } from "@/error";
import { db } from "@/lib/db";
import {
  CaloriesResponseSchema,
  MealSchemaBasic,
  MealSchemaBasicType,
  MealSchemaFullInfo,
  MealSchemaFullInfoType,
} from "@/schemas/index";
import { endOfDay, startOfDay } from "date-fns";
import { createTranslator } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { currentUser } from "./auth";
import { increaseRequestsAmount } from "./user";
import { subDays, eachDayOfInterval, format, isSameDay } from "date-fns";

export const getWeeklyNutritionReport = async (
  date: Date = new Date(),
  rollingWeek: boolean = false,
) => {
  const user = await currentUser();
  if (!user?.id) throw new Error("Unauthorized");

  let start: Date;
  let end: Date;

  if (rollingWeek) {
    end = new Date(date);
    start = subDays(end, 6);
  } else {
    start = startOfWeek(date, { weekStartsOn: 1 });
    end = endOfWeek(date, { weekStartsOn: 1 });
  }

  const meals = await db.meal.findMany({
    where: {
      userId: user.id,
      date: {
        gte: start,
        lte: end,
      },
    },
  });

  const daysOfWeek = eachDayOfInterval({ start, end });

  const weeklyReport = daysOfWeek.map((day) => {
    const dayMeals = meals.filter((meal) =>
      isSameDay(new Date(meal.date), day),
    );

    const totals = dayMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.calories;
        acc.fats += meal.fats;
        acc.proteins += meal.proteins;
        acc.carbohydrates += meal.carbohydrates;
        return acc;
      },
      { calories: 0, fats: 0, proteins: 0, carbohydrates: 0 },
    );

    return {
      date: day,
      formattedDate: format(day, "EEEE, dd.MM"),
      ...totals,
    };
  });

  return weeklyReport;
};

export const createMeal = async (
  mealSchemaBasicValues: MealSchemaBasicType,
  mealSchemaFullInfo: MealSchemaFullInfoType,
  date: Date,
) => {
  const mealSchemaBasicValid = MealSchemaBasic.safeParse(mealSchemaBasicValues);
  const locale = await getLocale();
  const messages = await getMessages();
  const t = createTranslator({ locale, messages });
  console.log(
    "👉 [3] createMeal получил mealSchemaFullInfo:",
    mealSchemaFullInfo,
  );
  try {
    if (!mealSchemaBasicValid.success) {
      console.error(mealSchemaBasicValid.error.format());
      throw new ValidationError(locale, messages);
    }

    const mealSchemaFullInfoValid =
      MealSchemaFullInfo.safeParse(mealSchemaFullInfo);
    if (!mealSchemaFullInfoValid.success) {
      console.error(mealSchemaFullInfoValid.error.format());
      throw new ValidationError(locale, messages);
    }

    const user = await currentUser();

    const { name, weight } = mealSchemaBasicValid.data;
    const {
      time,
      avgCalories,
      carbohydrates,
      fats,
      proteins,
      recommendation,
      hasAllergens,
    } = mealSchemaFullInfoValid.data;

    const [hours, minutes] = time.split(":").map(Number);
    date.setHours(hours, minutes, 0, 0);

    await db.meal.create({
      data: {
        name,
        weight,
        calories: avgCalories,
        carbohydrates,
        fats,
        proteins,
        recommendation: recommendation ?? null,
        hasAllergens: hasAllergens ?? false,
        userId: user.id as string,
        date,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message as string };
    }
    console.error(error);
    return { error: t("Error.unknownError") as string };
  }
};

export const getMealsByDate = async (date: Date) => {
  const user = await currentUser();
  const meals = await db.meal.findMany({
    where: {
      date: {
        gte: startOfDay(date),
        lte: endOfDay(date),
      },
      userId: user.id,
    },
    orderBy: {
      date: "asc",
    },
  });

  return meals;
};

export const getMealsBetween = async (startDate: Date, endDate: Date) => {
  const user = await currentUser();
  const meals = await db.meal.findMany({
    where: {
      date: {
        gte: startOfDay(startDate),
        lte: endOfDay(endDate),
      },
      userId: user.id,
    },
    orderBy: {
      date: "asc",
    },
  });

  return meals;
};

export const predictCalories = async (mealName: string, weight: number) => {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY });
  const locale = await getLocale();
  const messages = await getMessages();
  const t = createTranslator({ locale, messages });

  try {
    await increaseRequestsAmount();

    const user = await currentUser();
    if (!user?.id) {
      throw new Error("Unauthorized");
    }

    const dbUser = await db.user.findUnique({
      where: { id: user.id },
      select: { allergens: true, goal: true },
    });

    const allergens: string[] = dbUser?.allergens ?? [];
    const goal: string = dbUser?.goal ?? "maintain";

    const userPrompt = t("OpenAI.UserPromt")
      .replace(":mealName", mealName)
      .replace(":weight", weight.toString())
      .replace(
        ":allergens",
        allergens.length > 0 ? allergens.join(", ") : "немає",
      )
      .replace(":goal", goal);

    const completion = await openai.beta.chat.completions.parse({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: t("OpenAI.SystemMessage"),
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      response_format: zodResponseFormat(CaloriesResponseSchema, "calories"),
    });

    const parsedData = completion.choices[0].message.parsed;

    return parsedData;
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return {
        minCalories: 0,
        maxCalories: 0,
        avgCalories: 0,
        proteins: 0,
        fats: 0,
        carbohydrates: 0,
        recommendation: "",
        comment: t("Error.requestLimit"),
        error: error.message,
        hasAllergens: false,
      };
    }
    if (error instanceof Error) {
      console.error(t("Error.calculateCalories"), error);
      return {
        minCalories: 0,
        maxCalories: 0,
        avgCalories: 0,
        proteins: 0,
        fats: 0,
        carbohydrates: 0,
        recommendation: "",
        comment: t("Error.unknownMeal"),
        error: error.message ?? t("Error.unknownError"),
        hasAllergens: false,
      };
    }
    return {
      minCalories: 0,
      maxCalories: 0,
      avgCalories: 0,
      proteins: 0,
      fats: 0,
      carbohydrates: 0,
      recommendation: "",
      comment: t("Error.unknownError"),
      error: t("Error.unknownError"),
      hasAllergens: false,
    };
  }
};

export const deleteMeal = async (mealId: string) => {
  const user = await currentUser();

  await db.meal.deleteMany({
    where: {
      id: mealId,
      userId: user.id,
    },
  });
};
