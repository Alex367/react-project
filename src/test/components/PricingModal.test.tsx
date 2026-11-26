import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PricingModal from "@/components/itemDetail/PricingModal";

vi.mock("@heroui/react", async (importOriginal) => {
    const actual = await importOriginal<Record<string, unknown>>();
    return {
        ...actual,
        // The real picker types through segmented fields jsdom cannot drive; a plain input
        // hands the typed day to `onChange` shaped the way the picker would hand it.
        DatePicker: ({ label, onChange }: { label: string; onChange: (value: { toDate: () => Date }) => void }) => (
            <input aria-label={label} onChange={(event) => onChange({ toDate: () => new Date(event.target.value) })} />
        ),
    };
});

vi.mock("@/context/useDateContext", () => ({
    useDateContext: () => ({ setDateRange: vi.fn(), datesSelected: false, startDate: null, endDate: null }),
}));
vi.mock("@/context/useCartContext", () => ({
    useCartContext: () => ({ cartEntries: [], clearCart: vi.fn() }),
}));
vi.mock("@/hooks/useClearPreReservation", () => ({
    useClearPreReservation: () => ({ clearPreReservation: vi.fn() }),
}));
vi.mock("@/context/usePreReserveActions", () => ({
    usePreReserveActions: () => ({ clearPreReserve: vi.fn() }),
}));
vi.mock("@/context/useConfirmedPlanContext", () => ({
    useConfirmedPlanContext: () => ({ changeConfirmedPlan: vi.fn() }),
}));

// Bali midnights: 2026-09-27 and 2026-10-04 are Sundays, the days between them working.
const SUNDAY = "2026-09-27T00:00:00+08:00";
const MONDAY = "2026-09-28T00:00:00+08:00";
const TUESDAY = "2026-09-29T00:00:00+08:00";
const NEXT_SUNDAY = "2026-10-04T00:00:00+08:00";

const SUNDAY_HINT = "Sunday is a non-working day — pick another day";

function confirmButton() {
    return screen.getByRole("button", { name: "Confirm dates" }) as HTMLButtonElement;
}

function pickDates(start: string, end: string) {
    fireEvent.change(screen.getByLabelText("Start date"), { target: { value: start } });
    fireEvent.change(screen.getByLabelText("End Date"), { target: { value: end } });
}

function renderModal() {
    return render(<PricingModal onClose={vi.fn()} selectedPlan="custom" />);
}

afterEach(cleanup);

describe("PricingModal", () => {
    it("refuses a Sunday typed as the start date and says why", () => {
        renderModal();

        pickDates(SUNDAY, TUESDAY);

        expect(confirmButton().disabled).toBe(true);
        expect(screen.getByText(SUNDAY_HINT)).toBeTruthy();
    });

    it("refuses a Sunday typed as the end date", () => {
        renderModal();

        pickDates(MONDAY, NEXT_SUNDAY);

        expect(confirmButton().disabled).toBe(true);
        expect(screen.getByText(SUNDAY_HINT)).toBeTruthy();
    });

    it("confirms a working pair", () => {
        renderModal();

        pickDates(MONDAY, TUESDAY);

        expect(confirmButton().disabled).toBe(false);
        expect(screen.getByText("The dates will be added to your cart")).toBeTruthy();
    });

    it("fills a quick selector with a range the confirm accepts", () => {
        renderModal();

        fireEvent.click(screen.getByRole("button", { name: "1 week" }));

        // Whatever today is — a Sunday included — the suggested week never touches one.
        expect(confirmButton().disabled).toBe(false);
        expect(screen.getByText("7 days")).toBeTruthy();
    });
});
