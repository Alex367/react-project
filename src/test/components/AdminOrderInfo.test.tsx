import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminOrderInfo from "@/components/adminOrderDetail/AdminOrderInfo";
import { orderResponse } from "@/test/config/fixtures";

vi.mock("@/hooks/useGetClientInfo", () => ({
    useGetClientInfo: () => ({
        adminClientData: { firstName: "Maria", lastName: "Kovalenko", email: "maria@example.com" },
        isPending: false,
        isError: false,
        refetch: vi.fn(),
    }),
}));

afterEach(cleanup);

describe("AdminOrderInfo", () => {
    it("shows the order's status next to its processing state", () => {
        render(<AdminOrderInfo order={orderResponse({ status: "DELIVERING", processingState: "ON_HOLD" })} />);

        expect(screen.getByRole("heading", { level: 3, name: "Status" })).toBeTruthy();
        expect(screen.getByText("Delivering")).toBeTruthy();
        expect(screen.getByText("On hold")).toBeTruthy();
    });

    it("lists who, when and how the order is delivered", () => {
        render(<AdminOrderInfo order={orderResponse()} />);

        expect(screen.getByText("Maria Kovalenko")).toBeTruthy();
        expect(screen.getByText("10/04/2026 — 17/04/2026")).toBeTruthy();
        expect(screen.getByText("View Location on Google Maps").closest("a")?.getAttribute("href")).toBe(
            "https://www.google.com/maps?q=-8.409518, 115.188919",
        );
    });
});
