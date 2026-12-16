import { CalorieCalculatorInput, CalorieObject } from "@/types/calorie-calculator.types";
import { getAgeFromBirthDate } from './date-util';
import { User } from "next-auth";

export const calculateCalories = ({
    weight,
    height,
    birthDate,
    gender,
    activityLevel,
    goal,
}: CalorieCalculatorInput): CalorieObject => {
    const age = getAgeFromBirthDate(birthDate);

    const bmr =
        gender === "male"
            ? 10 * weight + 6.25 * height - 5 * age + 5
            : 10 * weight + 6.25 * height - 5 * age - 161;

    let tdee = bmr * activityLevel;

    if (goal === "lose") tdee -= 500;
    if (goal === "gain") tdee += 500; 

    const proteins = weight * 1.5; 
    const fats = (tdee * 0.25) / 9; 
    const remainingCalories = tdee - proteins * 4 - fats * 9;
    const carbohydrates = remainingCalories / 4;

    return {
        calories: Math.round(tdee),
        proteins: Math.round(proteins),
        fats: Math.round(fats),
        carbohydrates: Math.round(carbohydrates),
    };
}

export const isBodyStatsFilled = (user: User) => {
    return !!user.height
        && !!user.weight
        && !!user.gender
        && !!user.birthDate
        && !!user.activityLevel
        && !!user.goal;
} 
