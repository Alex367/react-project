import { useState } from "react";
import { parseDate, type DateDuration } from "@internationalized/date";
import { DatePicker, Select, SelectItem } from "@heroui/react";

const RANGE_OPTIONS = [
    { key: "today", label: "Today" },
    { key: "1w", label: "One week" },
    { key: "1m", label: "One month" },
    { key: "3m", label: "Three months" },
    { key: "6m", label: "Six months" },
];

function isIsoDateString(value: string | null | undefined) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function formatDateValue(value: { toString: () => string } | null | undefined) {
    if (!value) return "";
    return value.toString();
}

const RANGE_DURATIONS: Record<string, DateDuration> = {
    "1w": { weeks: 1 },
    "1m": { months: 1 },
    "3m": { months: 3 },
    "6m": { months: 6 },
};

function getRangeDates(period: string, todayDate: string) {
    // Pure calendar arithmetic (no Date, no time zone): todayDate is already YYYY-MM-DD in Bali.
    const base = parseDate(todayDate);
    const duration = RANGE_DURATIONS[period];
    const end = duration ? base.add(duration) : base;

    return {
        startDate: base.toString(),
        endDate: end.toString(),
    };
}

function AdminItemChartPicker({
    setStartDate,
    setEndDate,
    startDate,
    endDate,
    todayDate,
}: Readonly<{
    setStartDate: (v: string) => void;
    setEndDate: (v: string) => void;
    startDate: string;
    endDate: string;
    todayDate: string;
}>) {
    const [period, setPeriod] = useState("today");

    const parsedStartDate = isIsoDateString(startDate) ? parseDate(startDate) : null;
    const parsedEndDate = isIsoDateString(endDate) ? parseDate(endDate) : null;

    return (
        <div className="w-full">
            <div className="flex w-full flex-wrap md:flex-nowrap gap-4 items-end">
                <DatePicker
                    label="From"
                    selectorButtonPlacement="start"
                    variant="underlined"
                    value={parsedStartDate}
                    onChange={(value) => {
                        setStartDate(formatDateValue(value));
                        setPeriod("");
                    }}
                    maxValue={parsedEndDate ?? undefined}
                    firstDayOfWeek="mon"
                    isInvalid={false}
                />

                <DatePicker
                    label="To"
                    selectorButtonPlacement="start"
                    variant="underlined"
                    value={parsedEndDate}
                    onChange={(value) => {
                        setEndDate(formatDateValue(value));
                        setPeriod("");
                    }}
                    minValue={parsedStartDate ?? undefined}
                    firstDayOfWeek="mon"
                    isInvalid={false}
                />

                <Select
                    label="Period"
                    variant="underlined"
                    placeholder="Select period"
                    selectedKeys={period ? [period] : []}
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0];
                        if (typeof selected !== "string" || !selected) return;

                        setPeriod(selected);

                        const { startDate, endDate } = getRangeDates(selected, todayDate);
                        setStartDate(startDate);
                        setEndDate(endDate);
                    }}
                >
                    {RANGE_OPTIONS.map((item) => (
                        <SelectItem key={item.key}>{item.label}</SelectItem>
                    ))}
                </Select>
            </div>
            <span className="flex w-full justify-center px-6 pt-4 text-xs font-normal text-foreground-500">
                Dates must be within one year
            </span>
        </div>
    );
}

export default AdminItemChartPicker;
