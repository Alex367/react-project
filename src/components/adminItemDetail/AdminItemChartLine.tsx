import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Badge from "@/components/ui/Badge";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { chartInk, themeColor } from "@/util/ChartTheme";

const SERIES = [
    { key: "free", label: "Free", variable: "--heroui-success-600", space: "hsl", tone: "success" },
    { key: "pending", label: "Pending", variable: "--heroui-warning-500", space: "hsl", tone: "warning" },
    { key: "booked", label: "Booked", variable: "--eq-info-600", space: "rgb", tone: "info" },
    { key: "maintenance", label: "Maintenance", variable: "--heroui-danger-600", space: "hsl", tone: "danger" },
] as const;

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

function AdminItemChartLine({ chartData }: Readonly<{ chartData: Record<string, unknown>[] }>) {
    const { axisTick, gridLine } = chartInk();
    const series = SERIES.map((s) => ({ ...s, color: themeColor(s.variable, s.space) }));

    return (
        <div className="h-[320px] w-full rounded-large border border-divider bg-content1 p-3">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={gridLine} strokeDasharray="3 3" />

                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: axisTick }} tickLine={false} axisLine={false} />

                    <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: axisTick }}
                        tickLine={false}
                        axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} wrapperStyle={{ outline: "none" }} />
                    <Legend verticalAlign="top" align="left" content={<ChartLegend />} />

                    {series.map((s) => (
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

export default AdminItemChartLine;
