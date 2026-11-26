import { describe, expect, it } from "vitest";
import { TZDate } from "react-day-picker";
import {
    covertToUtcZ,
    formatDate,
    formatDateTime,
    formatDayMonth,
    isNonWorkingDay,
    isPastSameDayCutoff,
    toIsoDate,
    toWorkingDay,
    toWorkingRange,
} from "@/util/DateTimeUtils";

const BALI = "Asia/Makassar";

/** A Bali-zoned instant from its ISO form, for pinning "now" and calendar days in tests. */
function baliDate(iso: string): TZDate {
    return new TZDate(Date.parse(iso), BALI);
}

describe("covertToUtcZ", () => {
    it("returns the rental day at UTC midnight, as the API timestamps expect", () => {
        expect(covertToUtcZ(new Date("2026-04-10T02:00:00.000Z"), BALI)).toBe("2026-04-10T00:00:00.000Z");
    });

    it("uses the calendar day of the target zone, not of UTC", () => {
        // 18:30Z is already the 11th in Bali (UTC+8).
        expect(covertToUtcZ(new Date("2026-04-10T18:30:00.000Z"), BALI)).toBe("2026-04-11T00:00:00.000Z");
    });

    it("keeps the day when the instant is late in the zone's own day", () => {
        expect(covertToUtcZ(new Date("2026-04-10T15:59:00.000Z"), BALI)).toBe("2026-04-10T00:00:00.000Z");
    });

    it("crosses a month boundary correctly", () => {
        expect(covertToUtcZ(new Date("2026-04-30T17:00:00.000Z"), BALI)).toBe("2026-05-01T00:00:00.000Z");
    });

    it("keeps the zone of a date that already carries one", () => {
        const picked = new TZDate(Date.parse("2026-04-10T18:30:00.000Z"), BALI);

        expect(covertToUtcZ(picked, "UTC")).toBe("2026-04-11T00:00:00.000Z");
    });

    it("defaults to the configured Bali zone when none is passed", () => {
        // 18:30Z is the 11th in Bali; the default zone must produce the Bali day.
        expect(covertToUtcZ(new Date("2026-04-10T18:30:00.000Z"))).toBe("2026-04-11T00:00:00.000Z");
    });

    it("produces the timestamp format the specification documents", () => {
        expect(covertToUtcZ(new Date("2026-04-10T02:00:00.000Z"), BALI)).toMatch(
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
        );
    });
});

describe("formatDate", () => {
    it("formats a timestamp as DD/MM/YYYY", () => {
        expect(formatDate("2026-04-10T00:00:00.000Z")).toBe("10/04/2026");
    });

    it("pads single-digit days and months", () => {
        expect(formatDate("2026-01-05T00:00:00.000Z")).toBe("05/01/2026");
    });

    it("reads the instant in Bali time", () => {
        // 17:00Z on the 10th is already the 11th in Bali (UTC+8).
        expect(formatDate("2026-04-10T17:00:00.000Z")).toBe("11/04/2026");
    });

    it("accepts a Date instance", () => {
        expect(formatDate(new Date("2026-12-31T00:00:00.000Z"))).toBe("31/12/2026");
    });

    it("accepts epoch milliseconds", () => {
        expect(formatDate(Date.parse("2026-04-10T00:00:00.000Z"))).toBe("10/04/2026");
    });

    it("returns an empty string for a missing or unparseable value", () => {
        expect(formatDate(null)).toBe("");
        expect(formatDate(undefined)).toBe("");
        expect(formatDate("not a date")).toBe("");
    });
});

describe("formatDateTime", () => {
    it("formats as DD/MM/YYYY HH:mm on a 24-hour clock", () => {
        // 02:00Z is 10:00 in Bali (UTC+8).
        expect(formatDateTime("2026-04-10T02:00:00.000Z")).toBe("10/04/2026, 10:00");
    });

    it("reads the instant in Bali time, rolling the day over when it must", () => {
        // 17:00Z on the 10th is 01:00 on the 11th in Bali.
        expect(formatDateTime("2026-04-10T17:00:00.000Z")).toBe("11/04/2026, 01:00");
    });

    it("returns an empty string for a missing or unparseable value", () => {
        expect(formatDateTime(null)).toBe("");
        expect(formatDateTime(undefined)).toBe("");
        expect(formatDateTime("not a date")).toBe("");
    });
});

describe("formatDayMonth", () => {
    it("formats as DD/MM without the year", () => {
        expect(formatDayMonth("2026-04-10T00:00:00.000Z")).toBe("10/04");
    });

    it("returns an empty string for a missing value", () => {
        expect(formatDayMonth(null)).toBe("");
    });
});

describe("toIsoDate", () => {
    it("returns the Bali calendar day as YYYY-MM-DD", () => {
        expect(toIsoDate("2026-04-10T00:00:00.000Z")).toBe("2026-04-10");
    });

    it("uses the Bali day for an instant late in the UTC day", () => {
        expect(toIsoDate("2026-04-10T17:00:00.000Z")).toBe("2026-04-11");
    });

    it("returns an empty string for an unparseable value", () => {
        expect(toIsoDate("nope")).toBe("");
    });
});

describe("isPastSameDayCutoff", () => {
    it("is not past while the morning lasts", () => {
        expect(isPastSameDayCutoff(BALI, baliDate("2026-09-24T11:59:59+08:00"))).toBe(false);
    });

    it("treats the cutoff instant itself as still bookable, and one second later as past", () => {
        expect(isPastSameDayCutoff(BALI, baliDate("2026-09-24T12:00:00+08:00"))).toBe(false);
        expect(isPastSameDayCutoff(BALI, baliDate("2026-09-24T12:00:01+08:00"))).toBe(true);
    });

    it("does not read the truncated hour: half past noon is past, not equal", () => {
        expect(isPastSameDayCutoff(BALI, baliDate("2026-09-24T12:30:00+08:00"))).toBe(true);
    });
});

describe("isNonWorkingDay", () => {
    it("knows Sunday from the working week", () => {
        expect(isNonWorkingDay(baliDate("2026-09-27T00:00:00+08:00"))).toBe(true);
        expect(isNonWorkingDay(baliDate("2026-09-28T00:00:00+08:00"))).toBe(false);
    });

    it("answers for the zone the date carries: a Bali Sunday that is still Saturday in UTC", () => {
        // 18:00Z Saturday is 02:00 Sunday in Bali.
        expect(isNonWorkingDay(baliDate("2026-09-26T18:00:00Z"))).toBe(true);
    });
});

describe("toWorkingDay", () => {
    it("moves a Sunday forward to Monday and leaves working days alone", () => {
        expect(toIsoDate(toWorkingDay(baliDate("2026-09-27T00:00:00+08:00")))).toBe("2026-09-28");
        expect(toIsoDate(toWorkingDay(baliDate("2026-09-28T00:00:00+08:00")))).toBe("2026-09-28");
    });
});

describe("toWorkingRange", () => {
    it("keeps a range whose both ends already work", () => {
        const { start, end } = toWorkingRange(baliDate("2026-09-28T00:00:00+08:00"), 7);

        expect(toIsoDate(start)).toBe("2026-09-28");
        expect(toIsoDate(end)).toBe("2026-10-05");
    });

    it("slides the whole window off a Sunday start — the 'today is Sunday' case", () => {
        const { start, end } = toWorkingRange(baliDate("2026-09-27T00:00:00+08:00"), 7);

        expect(toIsoDate(start)).toBe("2026-09-28");
        expect(toIsoDate(end)).toBe("2026-10-05");
    });

    it("slides forward when only the return would land on a Sunday, keeping the length", () => {
        // A Friday start plus 30 days returns on a Sunday; the whole month moves to Saturday.
        const { start, end } = toWorkingRange(baliDate("2026-10-02T00:00:00+08:00"), 30);

        expect(toIsoDate(start)).toBe("2026-10-03");
        expect(toIsoDate(end)).toBe("2026-11-02");
    });

    it("settles a start that trades one Sunday for another", () => {
        // Sunday start moves to Monday, whose six-day return is the next Sunday — so it moves again.
        const { start, end } = toWorkingRange(baliDate("2026-09-27T00:00:00+08:00"), 6);

        expect(toIsoDate(start)).toBe("2026-09-29");
        expect(toIsoDate(end)).toBe("2026-10-05");
    });
});
