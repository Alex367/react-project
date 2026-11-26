import { addDays } from "date-fns";
import { TZDate } from "react-day-picker";
import Properties from "@/config/properties";

/** The location the whole app operates in. Every date shown to a user is in this zone. */
const TIME_ZONE = Properties.business.timezone;

/** Anything the formatters accept: an ISO string, epoch milliseconds, or a `Date`. */
type DateInput = Date | string | number | null | undefined;

/**
 * Converts an instant (or an already-zoned date) to the API timestamp format:
 * UTC-midnight of the calendar day it falls on **in Bali**.
 *
 * The time zone defaults to the configured location and normally should not be
 * passed — the argument exists only so tests can pin a specific zone.
 */
export function covertToUtcZ(value: Date | TZDate, timeZone: string = TIME_ZONE): string {
    const tzDate = value instanceof TZDate ? value : new TZDate(value.getTime(), timeZone);

    tzDate.setHours(0, 0, 0, 0);

    return new Date(
        Date.UTC(
            tzDate.getFullYear(),
            tzDate.getMonth(),
            tzDate.getDate(),
            tzDate.getHours(),
            tzDate.getMinutes(),
            tzDate.getSeconds(),
            0,
        ),
    ).toISOString();
}

/** `YYYY-MM-DD` for the given day in Bali — the shape date-picker state and the analytics API expect. */
export function toIsoDate(value: Date | string | number): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    const parts = new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: TIME_ZONE,
    }).formatToParts(date);

    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";

    return `${get("year")}-${get("month")}-${get("day")}`;
}

/**
 * The single date formatter for the whole UI: `DD/MM/YYYY`, always read in Bali time.
 * Accepts an ISO string, epoch milliseconds, or a `Date`.
 */
export function formatDate(value: DateInput): string {
    if (value === null || value === undefined) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: TIME_ZONE,
    }).format(date);
}

/**
 * `DD/MM/YYYY HH:mm` in Bali time — for audit trails, where the time of day is
 * the point. Uses a 24-hour clock so entries sort visually the way they read.
 */
export function formatDateTime(value: DateInput): string {
    if (value === null || value === undefined) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: TIME_ZONE,
    }).format(date);
}

/** `DD/MM` — same rules as {@link formatDate}, for dense spots (chart axes, compact chips) where the year is noise. */
export function formatDayMonth(value: DateInput): string {
    if (value === null || value === undefined) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        timeZone: TIME_ZONE,
    }).format(date);
}

/** The local time after which an order can no longer start the same day; the backend enforces the same value. */
const [CUTOFF_HOUR, CUTOFF_MINUTE] = Properties.business.sameDayOrderUntil.split(":").map(Number);

/**
 * Has the current Bali day passed its same-day cutoff?
 *
 * Comparing `getHours()` against the cutoff is not the same question: `getHours()`
 * truncates, so the whole 12:00–12:59 hour reads as `12` and only 13:00 counts as
 * "after 12". This compares the actual instant against the cutoff, so 12:00:01 is already past it.
 *
 * The time zone defaults to the configured location; `now` exists only so tests can pin an instant.
 */
export function isPastSameDayCutoff(timeZone: string = TIME_ZONE, now: TZDate = TZDate.tz(timeZone)): boolean {
    const cutoff = new TZDate(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        CUTOFF_HOUR,
        CUTOFF_MINUTE,
        0,
        0,
        timeZone,
    );

    return now.getTime() > cutoff.getTime();
}

/** `Date.getDay()` numbers for the configuration's day names. */
const DAY_NUMBERS: Record<string, number> = {
    SUNDAY: 0,
    MONDAY: 1,
    TUESDAY: 2,
    WEDNESDAY: 3,
    THURSDAY: 4,
    FRIDAY: 5,
    SATURDAY: 6,
};

/**
 * The closed weekdays in `Date.getDay()` numbering, for calendar matchers that take a
 * list rather than a predicate. Same rule as {@link isNonWorkingDay}, in the shape
 * `react-day-picker`'s `dayOfWeek` matcher expects.
 */
export const NON_WORKING_DAYS_OF_WEEK = Properties.business.nonWorkingDays.map((day) => DAY_NUMBERS[day]);

/**
 * Calendars run Monday to Sunday, which puts the closed day at the end of the row
 * instead of opening the week on it. `react-day-picker`'s `weekStartsOn` numbering.
 */
export const FIRST_DAY_OF_WEEK = 1;

/**
 * A configured non-working day — currently Sunday: nothing can be picked up or
 * returned that day, so no rental may start or end on one.
 *
 * Pass a `TZDate` — a plain `Date` answers for the browser's own zone, which is only
 * the same question when the visitor happens to be in Bali.
 */
export function isNonWorkingDay(value: Date): boolean {
    return NON_WORKING_DAYS_OF_WEEK.includes(value.getDay());
}

/**
 * The given day, or the next working day if it falls on a Sunday.
 *
 * Both ends of a rental move the same way — forward. A pickup that would land on
 * Sunday waits for Monday, and equipment that would come back on Sunday is returned
 * Monday instead, so the client never gets less time than the plan promises.
 */
export function toWorkingDay<T extends Date>(value: T): T {
    return isNonWorkingDay(value) ? (addDays(value, 1) as T) : value;
}

/**
 * The earliest rental window of exactly `days` length that starts on or after
 * `earliestStart` and has neither end on a closed Sunday.
 *
 * Moving only the return date would change the length the plan sells — a two-month
 * plan whose return fell on a Sunday would bill 61 days — so the whole window slides
 * forward instead, and the client gets the period they chose, starting a day later.
 */
export function toWorkingRange<T extends Date>(earliestStart: T, days: number): { start: T; end: T } {
    let start = earliestStart;

    // The configuration leaves most of the week open (as the backend's does), so only a
    // few starts can be ruled out — a closed pickup day, and the starts whose return
    // lands on one — and this settles within a week.
    while (isNonWorkingDay(start) || isNonWorkingDay(addDays(start, days))) {
        start = addDays(start, 1) as T;
    }

    return { start, end: addDays(start, days) as T };
}
