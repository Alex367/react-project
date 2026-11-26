import { parseDate } from "@internationalized/date";
import { describe, expect, it } from "vitest";
import {
    autoGranularity,
    isAfterBusinessToday,
    matchingPreset,
    periodDays,
    periodError,
    presetPeriod,
} from "@/components/adminFinance/financePeriod";

const NOW = parseDate("2026-09-23");

describe("presetPeriod", () => {
    it.each`
        preset             | from            | to
        ${"THIS_MONTH"}    | ${"2026-09-01"} | ${"2026-09-23"}
        ${"LAST_MONTH"}    | ${"2026-08-01"} | ${"2026-08-31"}
        ${"LAST_3_MONTHS"} | ${"2026-07-01"} | ${"2026-09-23"}
        ${"THIS_YEAR"}     | ${"2026-01-01"} | ${"2026-09-23"}
    `("$preset runs from $from to $to", ({ preset, from, to }) => {
        expect(presetPeriod(preset, NOW)).toEqual({ from, to });
    });

    it("crosses the year boundary for last month in January", () => {
        expect(presetPeriod("LAST_MONTH", parseDate("2026-01-10"))).toEqual({ from: "2025-12-01", to: "2025-12-31" });
    });
});

describe("matchingPreset", () => {
    it("recognises a preset period and nothing else", () => {
        expect(matchingPreset({ from: "2026-09-01", to: "2026-09-23" }, NOW)).toBe("THIS_MONTH");
        expect(matchingPreset({ from: "2026-09-02", to: "2026-09-23" }, NOW)).toBeUndefined();
    });
});

describe("periodDays", () => {
    it("counts both ends", () => {
        expect(periodDays({ from: "2026-09-23", to: "2026-09-23" })).toBe(1);
        expect(periodDays({ from: "2026-01-01", to: "2026-12-31" })).toBe(365);
    });
});

describe("periodError", () => {
    it("accepts a period of exactly the server's limit", () => {
        expect(periodDays({ from: "2024-12-31", to: "2026-12-31" })).toBe(731);
        expect(periodError({ from: "2024-12-31", to: "2026-12-31" })).toBeUndefined();
    });

    it("names what is wrong with a period the server would refuse", () => {
        expect(periodError({ from: "", to: "2026-09-23" })).toBe("Pick both dates.");
        expect(periodError({ from: "2026-09-23", to: "2026-09-01" })).toBe("The end date is before the start date.");
        expect(periodError({ from: "2024-12-30", to: "2026-12-31" })).toBe("A report can cover at most 731 days.");
    });
});

describe("isAfterBusinessToday", () => {
    it("allows today and before, not tomorrow", () => {
        expect(isAfterBusinessToday("2026-09-23", NOW)).toBe(false);
        expect(isAfterBusinessToday("2026-09-01", NOW)).toBe(false);
        expect(isAfterBusinessToday("2026-09-24", NOW)).toBe(true);
    });
});

describe("autoGranularity", () => {
    it("picks days for a month, weeks for a quarter and months beyond", () => {
        expect(autoGranularity({ from: "2026-09-01", to: "2026-09-30" })).toBe("DAY");
        expect(autoGranularity({ from: "2026-07-01", to: "2026-09-30" })).toBe("WEEK");
        expect(autoGranularity({ from: "2026-01-01", to: "2026-09-30" })).toBe("MONTH");
    });
});
