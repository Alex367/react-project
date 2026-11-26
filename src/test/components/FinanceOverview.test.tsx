import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import FinanceOverview from "@/components/adminFinance/FinanceOverview";

const { reports } = vi.hoisted(() => ({
    reports: {} as { summary?: api.FinanceSummaryResponseDto; profit?: api.FinanceProfitResponseDto; error?: Error },
}));

function query<T>(data: T | undefined) {
    return { data, isPending: false, error: reports.error ?? null, refetch: vi.fn() };
}

vi.mock("@/hooks/useOwnerFinance", () => ({
    useFinanceSummary: () => query(reports.summary),
    useFinanceProfit: () => query(reports.profit),
}));
// The chart measures its container, which jsdom cannot; its drawing is not what these tests are about.
vi.mock("@/components/adminFinance/FinanceTrendChart", () => ({ default: () => <p>Trend chart</p> }));

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

function summary(overrides: Partial<api.FinanceSummaryResponseDto> = {}): api.FinanceSummaryResponseDto {
    return {
        ...PERIOD,
        granularity: "DAY",
        accrued: "2800000",
        collected: "1000000",
        depositsReceived: "3760000",
        depositsReturned: "3260000",
        depositsWithheld: "500000",
        series: [],
        previousPeriod: { from: "2026-08-09", to: "2026-08-31", accrued: "2000000", collected: "0" },
        ...overrides,
    };
}

const profit: api.FinanceProfitResponseDto = {
    ...PERIOD,
    collected: "1000000",
    withheldIncome: "500000",
    expenses: "600000",
    profit: "900000",
    equipmentPurchases: "1500000",
    netAfterEquipment: "-600000",
    expensesByCategory: [],
    months: [],
};

function renderOverview() {
    return render(
        <MemoryRouter>
            <FinanceOverview period={PERIOD} />
        </MemoryRouter>,
    );
}

afterEach(() => {
    cleanup();
    reports.summary = undefined;
    reports.profit = undefined;
    reports.error = undefined;
});

describe("FinanceOverview", () => {
    it("compares billing with the previous period, and says when there is nothing to compare", () => {
        reports.summary = summary();
        reports.profit = profit;
        renderOverview();

        expect(screen.getByText("+40% vs previous period")).toBeTruthy();
        expect(screen.getByText("Nothing in the previous period")).toBeTruthy();
    });

    it("calls billing billed, and bases the profit card on the money collected", () => {
        reports.summary = summary();
        reports.profit = profit;
        renderOverview();

        expect(screen.getByText("Billed")).toBeTruthy();
        expect(screen.queryByText("Accrued")).toBeNull();
        expect(screen.getByText("Collected, plus withheld deposits, minus expenses")).toBeTruthy();
    });

    it("builds the profit up from what was collected, and sets the units bought after it", () => {
        reports.summary = summary();
        reports.profit = profit;
        renderOverview();

        const statement = within(screen.getByRole("heading", { level: 2, name: "Profit" }).parentElement!);
        expect(statement.getAllByRole("term").map((term) => term.textContent)).toEqual([
            "Collected",
            "Withheld deposits",
            "Expenses",
            "Profit",
            "Units bought",
            "Net after purchases",
        ]);
        expect(
            statement.getAllByRole("definition").map((value) => value.textContent?.replaceAll("\u00a0", " ")),
        ).toEqual(["IDR 1,000,000", "IDR 500,000", "-IDR 600,000", "IDR 900,000", "-IDR 1,500,000", "-IDR 600,000"]);
    });

    it("shows the server's reason when a report fails", () => {
        reports.error = new Error("The period is longer than 731 days. Request a shorter one.");
        renderOverview();

        expect(
            screen.getAllByText("The period is longer than 731 days. Request a shorter one.").length,
        ).toBeGreaterThan(0);
        expect(screen.getAllByRole("button", { name: "Try again" }).length).toBeGreaterThan(0);
    });

    it("falls back to its own words when the failure brings none", () => {
        reports.error = new Error("");
        renderOverview();

        expect(screen.getByText("We couldn't load the trend.")).toBeTruthy();
    });
});
