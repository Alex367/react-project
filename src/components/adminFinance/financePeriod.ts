import { type CalendarDate, endOfMonth, parseDate, startOfMonth, startOfYear, today } from "@internationalized/date";
import type * as api from "@/api/shared/schema";
import Properties from "@/config/properties";
import type { ReportPeriod } from "@/service/OwnerService";

/** The server refuses longer reports; see ReportPeriod.MAX_DAYS on the backend. */
export const MAX_PERIOD_DAYS = 731;

export type PeriodPreset = "THIS_MONTH" | "LAST_MONTH" | "LAST_3_MONTHS" | "THIS_YEAR";

export const PERIOD_PRESETS: { value: PeriodPreset; label: string }[] = [
    { value: "THIS_MONTH", label: "This month" },
    { value: "LAST_MONTH", label: "Last month" },
    { value: "LAST_3_MONTHS", label: "Last 3 months" },
    { value: "THIS_YEAR", label: "This year" },
];

/** Today as the business counts it: reports are cut by business dates in Bali, not by the viewer's clock. */
export function businessToday(): CalendarDate {
    return today(Properties.business.timezone);
}

function toPeriod(from: CalendarDate, to: CalendarDate): ReportPeriod {
    return { from: from.toString(), to: to.toString() };
}

/** Every preset looks back from today; the current ones end today rather than at a future month end. */
export function presetPeriod(preset: PeriodPreset, now: CalendarDate = businessToday()): ReportPeriod {
    switch (preset) {
        case "THIS_MONTH":
            return toPeriod(startOfMonth(now), now);
        case "LAST_MONTH": {
            const lastMonth = startOfMonth(now).subtract({ months: 1 });
            return toPeriod(lastMonth, endOfMonth(lastMonth));
        }
        case "LAST_3_MONTHS":
            return toPeriod(startOfMonth(now).subtract({ months: 2 }), now);
        case "THIS_YEAR":
            return toPeriod(startOfYear(now), now);
    }
}

/** Which preset a period is, if any, so the preset control can show it as chosen. */
export function matchingPreset(period: ReportPeriod, now: CalendarDate = businessToday()): PeriodPreset | undefined {
    return PERIOD_PRESETS.map(({ value }) => value).find((preset) => {
        const candidate = presetPeriod(preset, now);
        return candidate.from === period.from && candidate.to === period.to;
    });
}

/** Whether a business date lies after today in Bali — the server refuses those for money that already moved. */
export function isAfterBusinessToday(date: string, now: CalendarDate = businessToday()): boolean {
    return parseDate(date).compare(now) > 0;
}

/** Days covered, both ends included, the way the server counts them. */
export function periodDays(period: ReportPeriod): number {
    const from = parseDate(period.from);
    const to = parseDate(period.to);
    return to.compare(from) + 1;
}

/** Why the server would refuse this period, or undefined when it is fine to ask for. */
export function periodError(period: ReportPeriod): string | undefined {
    if (!period.from || !period.to) return "Pick both dates.";
    if (parseDate(period.to).compare(parseDate(period.from)) < 0) return "The end date is before the start date.";
    if (periodDays(period) > MAX_PERIOD_DAYS) return `A report can cover at most ${MAX_PERIOD_DAYS} days.`;
    return undefined;
}

/** Enough points to read a trend without drowning it: days for a month, weeks for a quarter, then months. */
export function autoGranularity(period: ReportPeriod): api.FinanceGranularityEnum {
    const days = periodDays(period);
    if (days <= 31) return "DAY";
    if (days <= 120) return "WEEK";
    return "MONTH";
}
