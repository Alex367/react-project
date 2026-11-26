import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import type * as api from "@/api/shared/schema";
import { ChargeRow, PaymentRow } from "@/components/adminOrderDetail/AdminOrderLedgers";

const charge: api.OrderChargeResponseDto = {
    id: "c1",
    orderNumber: "ORD-260904-AAAA1111",
    kind: "RENTAL",
    amount: "1400000",
    currency: "IDR",
    occurredOn: "2026-09-04",
    itemName: "PlayStation 5",
    recordedAt: "2026-09-04T02:00:00Z",
    recordedBy: "SYSTEM",
};

const payment: api.OrderPaymentResponseDto = {
    id: "p1",
    orderNumber: "ORD-260904-AAAA1111",
    kind: "PAYMENT_RECEIVED",
    amount: "1500000",
    currency: "IDR",
    method: "CASH",
    occurredOn: "2026-09-05",
    recordedAt: "2026-09-05T08:00:00Z",
    recordedBy: "ADMIN",
};

function renderRows(showOrder: boolean) {
    return render(
        <MemoryRouter>
            <ul>
                <ChargeRow charge={charge} showOrder={showOrder} />
                <PaymentRow payment={payment} showOrder={showOrder} />
            </ul>
        </MemoryRouter>,
    );
}

afterEach(cleanup);

describe("ledger rows", () => {
    it("leave the order out on the order's own page", () => {
        renderRows(false);

        expect(screen.queryByRole("link")).toBeNull();
    });

    it("link each row to its order in lists that span orders, with no way to reverse", () => {
        renderRows(true);

        const links = screen.getAllByRole("link", { name: "ORD-260904-AAAA1111" });
        expect(links).toHaveLength(2);
        expect(links[0].getAttribute("href")).toBe("/employee/admin/order/detail/ORD-260904-AAAA1111");
        expect(screen.queryByRole("button", { name: "Reverse" })).toBeNull();
    });
});
