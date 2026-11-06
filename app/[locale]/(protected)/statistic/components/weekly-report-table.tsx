"use client";

import { useEffect, useState } from "react";
import { getWeeklyNutritionReport } from "@/actions/meals";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, isSameDay } from "date-fns";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useTranslations } from "next-intl";

type ReportDay = {
  date: Date;
  formattedDate: string;
  calories: number;
  fats: number;
  proteins: number;
  carbohydrates: number;
};

const COLORS = {
  proteins: "#3b82f6", 
  fats: "#eab308",         
  carbohydrates: "#10b981",
};


export default function WeeklyReportTable() {
  const [reportData, setReportData] = useState<ReportDay[]>([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslations();
  
  useEffect(() => {
    getWeeklyNutritionReport(new Date(), true)
      .then((data) => setReportData(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">
        Завантаження тижневого звіту...
      </div>
    );
  }

  const todayRow = reportData.find((row) => isSameDay(new Date(row.date), new Date()));

  const todayCalories = Math.round(todayRow?.calories || 0);
  const todayProteins = Math.round(todayRow?.proteins || 0);
  const todayFats = Math.round(todayRow?.fats || 0);
  const todayCarbohydrates = Math.round(todayRow?.carbohydrates || 0);

  const pieData = [
    { name: t("WeightPage.WeightChartCircle.bilks"), value: todayProteins, color: COLORS.proteins, unit: t("WeightPage.WeightChartCircle.grams") },
    { name: t("WeightPage.WeightChartCircle.fats"), value: todayFats, color: COLORS.fats, unit: t("WeightPage.WeightChartCircle.grams") },
    { name: t("WeightPage.WeightChartCircle.carbohydrates"), value: todayCarbohydrates, color: COLORS.carbohydrates, unit: t("WeightPage.WeightChartCircle.grams") },
  ];

  const daysCount = reportData.length || 1;
  const averages = reportData.reduce(
    (acc, day) => {
      acc.calories += day.calories;
      acc.fats += day.fats;
      acc.proteins += day.proteins;
      acc.carbohydrates += day.carbohydrates;
      return acc;
    },
    { calories: 0, fats: 0, proteins: 0, carbohydrates: 0 }
  );

  const avgCalories = Math.round(averages.calories / daysCount);
  const avgFats = Math.round(averages.fats / daysCount);
  const avgProteins = Math.round(averages.proteins / daysCount);
  const avgCarbohydrates = Math.round(averages.carbohydrates / daysCount);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
      <Card className="w-full shadow-sm border-muted/60 overflow-hidden lg:col-span-2">
        <CardHeader className="bg-muted/30 pb-4">
          <CardTitle className="text-lg font-semibold tracking-tight">
            {t("WeightPage.WeightTable.label")}
          </CardTitle>
          <CardDescription>{t("WeightPage.WeightTable.text")}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-muted/10 text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">{t("WeightPage.WeightTable.data")}</th>
                  <th className="py-3 px-4 font-semibold text-orange-600 dark:text-orange-400">{t("WeightPage.WeightTable.calories")}</th>
                  <th className="py-3 px-4 font-semibold text-yellow-600 dark:text-yellow-400">{t("WeightPage.WeightTable.fats")}</th>
                  <th className="py-3 px-4 font-semibold text-blue-600 dark:text-blue-400">{t("WeightPage.WeightTable.bilks")}</th>
                  <th className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400">{t("WeightPage.WeightTable.carbohydrates")}</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {reportData.map((row, index) => {
                  const isToday = isSameDay(new Date(row.date), new Date());
                  const shortDate = format(new Date(row.date), "dd.MM");

                  return (
                    <tr 
                      key={index} 
                      className={`transition-colors ${
                        isToday 
                          ? "bg-primary/5 font-medium border-l-4 border-l-primary" 
                          : "hover:bg-muted/30"
                      }`}
                    >
                      <td className="py-3 px-4 font-medium text-foreground whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{shortDate}</span>
                          {isToday && (
                            <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full font-normal">
                              {t("WeightPage.WeightTable.today")}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-orange-700 dark:text-orange-300 font-bold">
                        {Math.round(row.calories)} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.kkals")}</span>
                      </td>
                      <td className="py-3 px-4 text-yellow-700 dark:text-yellow-300 font-bold">
                        {Math.round(row.fats)} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.grams")}</span>
                      </td>
                      <td className="py-3 px-4 text-blue-700 dark:text-blue-300 font-bold">
                        {Math.round(row.proteins)} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.grams")}</span>
                      </td>
                      <td className="py-3 px-4 text-emerald-700 dark:text-emerald-300 font-bold">
                        {Math.round(row.carbohydrates)} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.grams")}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-muted/50 border-t-2 border-muted font-bold text-sm">
                  <td className="py-3 px-4 text-foreground">
                    {t("WeightPage.WeightTable.average")}
                  </td>
                  <td className="py-3 px-4 text-orange-700 dark:text-orange-300">
                    {avgCalories} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.kkals")}</span>
                  </td>
                  <td className="py-3 px-4 text-yellow-700 dark:text-yellow-300">
                    {avgFats} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.grams")}</span>
                  </td>
                  <td className="py-3 px-4 text-blue-700 dark:text-blue-300">
                    {avgProteins} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.grams")}</span>
                  </td>
                  <td className="py-3 px-4 text-emerald-700 dark:text-emerald-300">
                    {avgCarbohydrates} <span className="text-xs font-normal text-muted-foreground">{t("WeightPage.WeightTable.grams")}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full shadow-sm border-muted/60 flex flex-col justify-between">
        <CardHeader className="bg-muted/30 pb-2">
          <CardTitle className="text-lg font-semibold tracking-tight">
            🎯 {t("WeightPage.WeightChartCircle.label")}
          </CardTitle>
          <CardDescription>{format(new Date(), "dd.MM.yyyy")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center p-4 flex-1">
          {/* График */}
          <div className="w-full h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any, name: any, item: any) => [
                    `${value} г`, 
                    name
                  ]}
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    borderColor: "hsl(var(--border))", 
                    borderRadius: "8px",
                    color: "hsl(var(--foreground))"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 w-full mt-3 text-center">
            {pieData.map((item, idx) => {
              const progress = item.target > 0 ? Math.min(Math.round((item.value / item.target) * 100), 100) : 0;
              return (
                <div key={idx} className="bg-muted/30 p-2 rounded-lg flex flex-col items-center border border-muted/60">
                  <span className="text-[15px] text-muted-foreground font-medium flex items-center gap-1 mb-0.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  
                  <span className="text-sm font-bold text-foreground">
                    {item.value} <span className="text-[15px] font-normal text-muted-foreground">/ {item.target}{item.unit}</span>
                  </span>

                  <div className="w-full bg-muted h-1 rounded-full mt-1.5 overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${progress}%`, backgroundColor: item.color }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 text-center">
            <span className="text-xs text-muted-foreground">
              {t("WeightPage.WeightChartCircle.all")} <strong className="text-foreground">{todayCalories} {t("WeightPage.WeightChartCircle.kkals")}</strong>
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}