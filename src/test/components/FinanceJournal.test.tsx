import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import FinanceJournal from "@/components/adminFinance/FinanceJournal";

const { state } = vi.hoisted(() => ({ state: { events: undefined as api.FinanceEventsResponseDto | undefined } }));

vi.mock("@/hooks/useOwnerFinance", () => ({
    useFinanceEvents: () => ({ data: state.events, isPending: false, error: null, refetch: vi.fn() }),
}));

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

function charge(id: string, occurredOn: string, recordedAt: string): api.OrderChargeResponseDto {
    return {
        id,
        orderNumber: `ORD-${id}`,
        kind: "RENTAL",
        amount: "1000000",
        currency: "IDR",
        occurredOn,
        recordedAt,
        recordedBy: "SYSTEM",
    };
}

function payment(id: string, occurredOn: string, recordedAt: string): api.OrderPaymentResponseDto {
    return {
        id,
        orderNumber: `ORD-${id}`,
        kind: "PAYMENT_RECEIVED",
        amount: "500000",
        currency: "IDR",
        method: "CASH",
        occurredOn,
        recordedAt,
        recordedBy: "ADMIN",
    };
}

function renderJournal() {
    return render(
        <MemoryRouter>
            <FinanceJournal period={PERIOD} />
        </MemoryRouter>,
    );
}

afterEach(() => {
    cleanup();
    state.events = undefined;
});

describe("FinanceJournal", () => {
    it("tells both ledgers as one story, newest day first and latest recorded first within it", () => {
        state.events = {
            ...PERIOD,
            charges: [
                charge("C-OLD", "2026-09-02", "2026-09-02T01:00:00Z"),
                charge("C-NEW", "2026-09-10", "2026-09-10T01:00:00Z"),
            ],
            payments: [payment("P-SAMEDAY", "2026-09-10", "2026-09-10T09:00:00Z")],
        };
        renderJournal();

        const orders = screen.getAllByRole("link").map((link) => link.textContent);
        expect(orders).toEqual(["ORD-P-SAMEDAY", "ORD-C-NEW", "ORD-C-OLD"]);
        expect(screen.getByText("2 billed · 1 money movement. Reversals show as their own rows.")).toBeTruthy();
    });

    it("says when no money moved", () => {
        state.events = { ...PERIOD, charges: [], payments: [] };
        renderJournal();

        expect(screen.getByText("No money moved in this period.")).toBeTruthy();
    });
});
