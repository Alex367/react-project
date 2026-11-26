import { describe, expect, it } from "vitest";
import PricingUtils from "@/util/PricingUtils";

describe("PricingUtils.formatMoney", () => {
    // Pinned because engines disagree: left to the locale data, Safari renders
    // IDR with two decimals while Chrome renders none.
    // The expected strings hold U+00A0: that is what Intl puts after a currency code.
    it("writes IDR without minor units", () => {
        expect(PricingUtils.formatMoney(3030000, "IDR")).toBe("IDR\u00a03,030,000");
    });

    it("drops a fractional remainder from an IDR amount", () => {
        expect(PricingUtils.formatMoney(3030000.4, "IDR")).toBe("IDR\u00a03,030,000");
    });

    it("keeps two decimals for USD and EUR", () => {
        expect(PricingUtils.formatMoney(1234.5, "USD")).toBe("$1,234.50");
        expect(PricingUtils.formatMoney(1234, "EUR")).toBe("€1,234.00");
    });

    it("falls back to a plain number when the currency code is unusable", () => {
        expect(PricingUtils.formatMoney(1234, "")).toBe("1,234");
    });
});

describe("PricingUtils.calculateWeeklyPrice", () => {
    it("converts a three-month price to a weekly one and rounds IDR up to 10000", () => {
        // 800000 / 90 * 7 = 62222.2 -> rounded up to 70000
        expect(PricingUtils.calculateWeeklyPrice("800000", "IDR", "threeMonths")).toBe("IDR 70,000");
    });

    it("keeps a weekly price already on a rounding step as is", () => {
        expect(PricingUtils.calculateWeeklyPrice("70000", "IDR", "week")).toBe("IDR 70,000");
    });

    it("rounds a weekly price below one step up to a whole step", () => {
        expect(PricingUtils.calculateWeeklyPrice("1000", "IDR", "week")).toBe("IDR 10,000");
    });

    it("reports missing prices instead of rendering NaN", () => {
        expect(PricingUtils.calculateWeeklyPrice(null, "IDR", "week")).toBe("Price not available");
        expect(PricingUtils.calculateWeeklyPrice("abc", "IDR", "week")).toBe("Price not available");
    });

    it("rounds USD up to the nearest half", () => {
        expect(PricingUtils.applySmartRounding(10.2, "USD")).toBe(10.5);
    });

    it("converts a monthly price over 30 days", () => {
        // 500000 / 30 * 7 = 116666.67 -> rounded up to 120000
        expect(PricingUtils.calculateWeeklyPrice("500000", "IDR", "month")).toBe("IDR 120,000");
    });

    it("converts a two-month price over 60 days", () => {
        // 900000 / 60 * 7 = 105000 -> rounded up to 110000
        expect(PricingUtils.calculateWeeklyPrice("900000", "IDR", "twoMonths")).toBe("IDR 110,000");
    });

    it("treats an unknown period as a weekly one", () => {
        expect(PricingUtils.calculateWeeklyPrice("10.2", "USD", "year")).toBe("$10.50");
    });

    it("accepts a numeric amount as well as a string one", () => {
        expect(PricingUtils.calculateWeeklyPrice(70000, "IDR", "week")).toBe("IDR 70,000");
    });

    it("renders a zero price rather than reporting it as missing", () => {
        expect(PricingUtils.calculateWeeklyPrice("0", "IDR", "week")).toBe("IDR 0");
    });

    it("reports an undefined price as missing", () => {
        expect(PricingUtils.calculateWeeklyPrice(undefined, "IDR", "week")).toBe("Price not available");
    });
});

describe("PricingUtils.applySmartRounding", () => {
    it("rounds IDR up to the nearest ten thousand", () => {
        expect(PricingUtils.applySmartRounding(75714.29, "IDR")).toBe(80000);
    });

    it("leaves an amount already on an IDR step untouched", () => {
        expect(PricingUtils.applySmartRounding(80000, "IDR")).toBe(80000);
    });

    // Pinned to the backend's `pricing.idr-rounding-unit`: if the two drift apart,
    // the quoted price stops matching the billed one.
    it("uses the same step the backend rounds with", () => {
        expect(PricingUtils.ROUNDING_UNITS.IDR).toBe(10000);
    });

    it("rounds EUR up to the nearest half", () => {
        expect(PricingUtils.applySmartRounding(10.6, "EUR")).toBe(11);
    });

    it("keeps a half-step amount untouched", () => {
        expect(PricingUtils.applySmartRounding(10.5, "USD")).toBe(10.5);
    });

    it("rounds a currency without its own step up to a whole number", () => {
        expect(PricingUtils.applySmartRounding(10.2, "JPY")).toBe(11);
    });
});

describe("PricingUtils.calculateLowestWeeklyPrice", () => {
    it("falls back when pricing is absent", () => {
        expect(PricingUtils.calculateLowestWeeklyPrice(null)).toBe("Price not available");
        expect(PricingUtils.calculateLowestWeeklyPrice({ currency: "IDR" })).toBe("Price not available");
    });

    it("derives the weekly price from the three-month tier", () => {
        // 1200000 / 90 * 7 = 93333.33 -> rounded up to 100000
        expect(PricingUtils.calculateLowestWeeklyPrice({ pricePerThreeMonths: "1200000", currency: "IDR" })).toBe(
            "IDR 100,000",
        );
    });

    it("still formats a price when the pricing carries no currency", () => {
        expect(PricingUtils.calculateLowestWeeklyPrice({ pricePerThreeMonths: "900" })).toBe("70");
    });
});
