/** Recharts tooltip payload, narrowed to what the charts here render. */
export interface ChartTooltipProps {
    active?: boolean;
    payload?: { name?: string; value?: number; color?: string; dataKey?: string; payload?: Record<string, unknown> }[];
    label?: string;
    /** Field of the hovered row shown as the tooltip's heading. */
    labelKey?: string;
    formatValue?: (value: number | undefined) => string;
}

/** One tooltip for every chart: the row's heading, then a coloured line per series. */
export function ChartTooltip({
    active,
    payload,
    labelKey = "fullDate",
    formatValue = (value) => String(value ?? ""),
}: Readonly<ChartTooltipProps>) {
    if (!active || !payload?.length) return null;

    const heading = payload[0]?.payload?.[labelKey];
    const headingLabel = typeof heading === "string" ? heading : "";

    return (
        <div className="rounded-medium border border-divider bg-content1 px-3 py-2 shadow-medium">
            <p className="mb-2 text-xs font-semibold text-foreground">{headingLabel}</p>
            <div className="space-y-1">
                {payload.map((entry) => (
                    <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span className="capitalize text-foreground-500">{entry.name}</span>
                        </div>
                        <span className="font-semibold tabular-nums text-foreground">{formatValue(entry.value)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
