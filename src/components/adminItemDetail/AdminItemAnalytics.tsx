import type * as api from "@/api/shared/schema";
import { Card, CardBody, CardFooter, CardHeader, Spinner } from "@heroui/react";
import { motion } from "framer-motion";
import { useEntireItemAnalytics } from "@/hooks/useEntireItemAnalytics";
import { type ReactNode, useState } from "react";
import AdminItemChartPicker from "./AdminItemChartPicker";
import { formatDate, formatDayMonth, toIsoDate } from "@/util/DateTimeUtils";
import { TZDate } from "react-day-picker";
import Properties from "@/config/properties";
import AdminItemInstanceList from "./AdminItemInstanceList";
import AdminItemChartLine from "./AdminItemChartLine";

const MotionDiv = motion.div;

function AdminItemAnalytics({ itemData }: Readonly<{ itemData: api.ItemResponseDto }>) {
    const timeZone = Properties.business.timezone;

    const today = TZDate.tz(timeZone);

    const endInitialDate = toIsoDate(today);
    const startInitialDate = toIsoDate(today);

    const [startDate, setStartDate] = useState(startInitialDate);
    const [endDate, setEndDate] = useState(endInitialDate);

    const { isPending, analyticsInfo, isError, error } = useEntireItemAnalytics({
        startDate,
        endDate,
    });

    const dailySnapshots = analyticsInfo?.dailySnapshots ?? [];

    const chartData = dailySnapshots.map((snapshot) => ({
        date: formatDayMonth(snapshot.date),
        fullDate: formatDate(snapshot.date),
        free: snapshot.statusCounts?.free ?? 0,
        pending: snapshot.statusCounts?.pending ?? 0,
        booked: snapshot.statusCounts?.booked ?? 0,
        maintenance: snapshot.statusCounts?.maintenance ?? 0,
    }));

    const hasData = chartData.length > 0;

    let analyticsContent: ReactNode;
    if (isPending) {
        analyticsContent = (
            <div className="h-80 flex items-center justify-center">
                <Spinner color="primary" size="md" label="Loading analytics..." />
            </div>
        );
    } else if (isError) {
        analyticsContent = (
            <div className="h-80 flex items-center justify-center text-foreground-500 font-medium">
                {error?.message || "Failed to load analytics"}
            </div>
        );
    } else if (!hasData) {
        analyticsContent = (
            <div className="h-80 flex items-center justify-center text-foreground-400">No data available</div>
        );
    } else {
        analyticsContent = <AdminItemChartLine chartData={chartData} />;
    }

    return (
        <MotionDiv
            className="mt-8"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
        >
            <Card className="shadow-medium">
                {/* items-start: HeroUI's CardHeader centers its children, which would
                    pull the title off the card's left edge in the stacked layout. */}
                <CardHeader className="flex flex-col items-start gap-3 px-6 pb-0 pt-4 sm:flex-row sm:items-end sm:justify-between">
                    <h2 className="shrink-0 text-lg font-semibold tracking-tight">Usage Analytics</h2>
                    <div className="w-full sm:max-w-xl">
                        <AdminItemChartPicker
                            setStartDate={setStartDate}
                            setEndDate={setEndDate}
                            startDate={startDate}
                            endDate={endDate}
                            todayDate={endInitialDate}
                        />
                    </div>
                </CardHeader>
                <CardBody className="p-6 pt-4">{analyticsContent}</CardBody>
                {/* p-0: the instances section brings its own padding, matching the
                    card header and body instead of nesting inside HeroUI's. */}
                <CardFooter className="p-0">
                    <AdminItemInstanceList itemData={itemData} startDate={startDate} endDate={endDate} />
                </CardFooter>
            </Card>
        </MotionDiv>
    );
}

export default AdminItemAnalytics;
