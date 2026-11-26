import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type * as api from "@/api/shared/schema";
import Badge from "@/components/ui/Badge";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { chartInk, themeColor } from "@/util/ChartTheme";
import { formatDate, formatDayMonth } from "@/util/DateTimeUtils";
import Properties from "@/config/properties";
import { formatAmount } from "./financeFormat";

const SERIES = [
    { key: "accrued", label: "Billed", variable: "--eq-info-600", space: "rgb", tone: "info" },
    { key: "collected", label: "Collected", variable: "--heroui-success-600", space: "hsl", tone: "success" },
] as const;

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "2-digit",
    timeZone: Properties.business.timezone,
});
const monthHeading = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: Properties.business.timezone,
});

function bucketLabels(periodStart: string, granularity: api.FinanceGranularityEnum) {
    switch (granularity) {
        case "DAY":
            return { axis: formatDayMonth(periodStart), heading: formatDate(periodStart) };
        case "WEEK":
            return { axis: formatDayMonth(periodStart), heading: `Week of ${formatDate(periodStart)}` };
        case "MONTH":
            return {
                axis: monthLabel.format(new Date(periodStart)),
                heading: monthHeading.format(new Date(periodStart)),
            };
    }
}

function ChartLegend() {
    return (
        <div className="mb-4 flex flex-wrap justify-end gap-2">
            {SERIES.map((s) => (
                <Badge key={s.key} tone={s.tone} dot>
                    {s.label}
                </Badge>
            ))}
        </div>
    );
}

/** Billed against collected per bucket: the gap between the lines is money billed but not yet in hand. */
function FinanceTrendChart({
    series,
    granularity,
}: Readonly<{
    series: api.FinanceSummaryPointDto[];
    granularity: api.FinanceGranularityEnum;
}>) {
    const { axisTick, gridLine } = chartInk();
    const lines = SERIES.map((s) => ({ ...s, color: themeColor(s.variable, s.space) }));
    const data = series.map((point) => {
        const labels = bucketLabels(point.periodStart, granularity);
        return {
            date: labels.axis,
            fullDate: labels.heading,
            accrued: Number(point.accrued),
            collected: Number(point.collected),
        };
    });

    return (
        <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={gridLine} strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: axisTick }} tickLine={false} axisLine={false} />
                    <YAxis
                        tickFormatter={(value: number) => compact.format(value)}
                        tick={{ fontSize: 11, fill: axisTick }}
                        tickLine={false}
                        axisLine={false}
                        width={48}
                    />
                    <Tooltip
                        content={<ChartTooltip formatValue={(value) => formatAmount(value ?? 0)} />}
                        wrapperStyle={{ outline: "none" }}
                    />
                    <Legend verticalAlign="top" align="left" content={<ChartLegend />} />
                    {lines.map((s) => (
                        <Line
                            key={s.key}
                            type="monotone"
                            dataKey={s.key}
                            name={s.label}
                            stroke={s.color}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, fill: s.color }}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export default FinanceTrendChart;
