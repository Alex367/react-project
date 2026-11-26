import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminFinancePage from "@/page/employee/admin/AdminFinancePage";
import { presetPeriod } from "@/components/adminFinance/financePeriod";

const { overviewPeriods, exportEvents } = vi.hoisted(() => ({
    overviewPeriods: [] as { from: string; to: string }[],
    exportEvents: vi.fn(),
}));

vi.mock("@/components/adminFinance/FinanceOverview", () => ({
    default: ({ period }: { period: { from: string; to: string } }) => {
        overviewPeriods.push(period);
        return <p>Overview for {`${period.from} – ${period.to}`}</p>;
    },
}));

vi.mock("@/hooks/useFinanceExport", () => ({
    useFinanceExport: () => ({ exportEvents, isExporting: false }),
}));

// A plain input in place of the segmented picker, so a test can type a date the page must refuse.
vi.mock("@/components/ui/AppDatePicker", () => ({
    default: ({
        label,
        value,
        onChange,
        errorMessage,
    }: {
        label: string;
        value: string;
        onChange: (value: string) => void;
        errorMessage?: string;
    }) => (
        <label>
            {label}
            <input value={value} onChange={(event) => onChange(event.target.value)} />
            {errorMessage && <p>{errorMessage}</p>}
        </label>
    ),
}));

afterEach(() => {
    cleanup();
    overviewPeriods.length = 0;
    exportEvents.mockReset();
});

describe("AdminFinancePage", () => {
    it("opens on this month", () => {
        render(
            <MemoryRouter>
                <AdminFinancePage />
            </MemoryRouter>,
        );

        const thisMonth = presetPeriod("THIS_MONTH");
        expect(screen.getByRole("button", { name: "This month" }).getAttribute("aria-pressed")).toBe("true");
        expect(overviewPeriods.at(-1)).toEqual(thisMonth);
    });

    it("switches every report to a preset period", () => {
        render(
            <MemoryRouter>
                <AdminFinancePage />
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Last month" }));

        expect(screen.getByText(new RegExp(presetPeriod("LAST_MONTH").from))).toBeTruthy();
    });

    it("exports the chosen period's events", () => {
        render(
            <MemoryRouter>
                <AdminFinancePage />
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Last month" }));
        fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));

        expect(exportEvents).toHaveBeenCalledWith(presetPeriod("LAST_MONTH"));
    });

    it("repeats the period problem in the report panel and holds the export", () => {
        render(
            <MemoryRouter>
                <AdminFinancePage />
            </MemoryRouter>,
        );

        fireEvent.change(screen.getByLabelText("To"), { target: { value: "2020-01-01" } });

        expect(screen.queryByText(/Overview for/)).toBeNull();
        expect(
            screen.getByText("The end date is before the start date. Fix the period above to see the reports."),
        ).toBeTruthy();
        expect((screen.getByRole("button", { name: "Export CSV" }) as HTMLButtonElement).disabled).toBe(true);
    });
});
