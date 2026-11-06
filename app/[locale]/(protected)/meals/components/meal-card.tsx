import { deleteMeal } from "@/actions/meals";
import { AlertModal } from "@/components/modals/alert-modal";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { colors } from "@/components/ui/colors";
import { icons } from "@/components/ui/icons";
import { Meal } from "@prisma/client";
import { format } from "date-fns";
import { Clock, X, AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import MealStats from "./meal-stats";

interface MealCardProps {
  meal: Meal & { hasAllergens?: boolean; comment?: string | null };
  updateMealsState: () => Promise<void>;
}

const MealCard = ({ meal, updateMealsState }: MealCardProps) => {
  const t = useTranslations("Common");
  const [alertOpen, setAlertOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isExpanded, setIsExpanded] = useState(false);

  const onDelete = () => {
    startTransition(() => {
      deleteMeal(meal.id)
        .then(() => {
          setAlertOpen(false);
          updateMealsState();
        })
        .catch((err) => console.error(err));
    });
  };

  return (
    <>
      <AlertModal
        isOpen={alertOpen}
        onClose={() => setAlertOpen(false)}
        onConfirm={onDelete}
        loading={isPending}
      />
      <Card className={meal.hasAllergens ? "border-red-500 bg-red-50/10" : ""}>
        <CardHeader className="relative">
          <Button
            variant="link"
            className="absolute top-1 right-1 hover:text-red-500 transition-colors"
            onClick={() => setAlertOpen(true)}
          >
            <X />
          </Button>
          <CardTitle className="flex items-center gap-2">
            {meal.name}
            {meal.hasAllergens && (
              <span className="flex items-center text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">
                <AlertTriangle size={12} className="mr-1" />
                {t("allergy")} !
              </span>
            )}
          </CardTitle>
          <CardDescription className="flex items-center gap-1">
            <Clock size="14" /> {format(new Date(meal.date), "HH:mm")}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col max-w-[500px] gap-4">
          <div className="flex gap-2 justify-around w-full">
            <MealStats
              icon={icons["calories"]}
              value={meal.calories}
              color={colors["calories"]}
            />
            <MealStats
              icon={icons["fats"]}
              value={meal.fats}
              color={colors["fats"]}
            />
            <MealStats
              icon={icons["proteins"]}
              value={meal.proteins}
              color={colors["proteins"]}
            />
            <MealStats
              icon={icons["carbohydrates"]}
              value={meal.carbohydrates}
              color={colors["carbohydrates"]}
            />
            <MealStats
              icon={icons["weight"]}
              value={meal.weight + " " + t("gramShort")}
              color={colors["weight"]}
            />
          </div>

          {meal.comment && (
            <div className="text-sm bg-red-50 border border-red-200 p-3 rounded-lg flex items-start gap-2 text-red-700">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <p>{meal.comment}</p>
            </div>
          )}

          {meal.recommendation && (
            <div
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm bg-muted/50 p-3 rounded-lg flex items-start gap-2 text-muted-foreground cursor-pointer transition-all hover:bg-muted/80"
            >
              <p
                className={`whitespace-pre-line ${isExpanded ? "" : "line-clamp-2"}`}
              >
                {meal.recommendation}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default MealCard;
