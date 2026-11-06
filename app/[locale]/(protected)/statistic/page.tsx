import { Card, CardContent } from "@/components/ui/card";
import DefaultLoader from "@/components/ui/loading/default-loader";
import { Suspense } from "react";
import CurrentWeight from "./components/current-weight";
import WeightChartData from "./components/weight-chart-data";
import WeeklyReportTable from "./components/weekly-report-table";

const WeightPage = () => {
    return (
        <Card>
            <CardContent className="flex flex-col gap-4">
                <Suspense fallback={<DefaultLoader />}>
                    <CurrentWeight />
                </Suspense>
            </CardContent>
            <div className="m-5">
              <Suspense fallback={<DefaultLoader />}>
                <WeightChartData />
              </Suspense>
            </div>
            <div className="flex gap-2">
              <Suspense fallback={<DefaultLoader />}>
                <WeeklyReportTable />
              </Suspense>
              
            </div>
        </Card>
    );
}

export default WeightPage;