import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type * as api from "@/api/shared/schema";
import ClientOrderList from "@/components/clientOrderDetail/ClientOrderList";

/** Only the fields the component reads; a cancelled order answers without `orderItems` at all. */
function orderWith(orderItems?: { name: string; instances?: { serialNumber: string }[] }[]) {
    return { orderNumber: "ORD-260923-52BAE", orderItems } as unknown as api.OrderResponseDto;
}

afterEach(cleanup);

describe("ClientOrderList", () => {
    it("lists the booked items with their count", () => {
        render(
            <ClientOrderList
                order={orderWith([{ name: "PlayStation 5", instances: [{ serialNumber: "PS5-12345" }] }])}
            />,
        );

        expect(screen.getByText("(1)")).toBeTruthy();
        expect(screen.getByText("PlayStation 5")).toBeTruthy();
    });

    it("survives an order that has released its items", () => {
        render(<ClientOrderList order={orderWith(undefined)} />);

        expect(screen.getByText("(0)")).toBeTruthy();
    });
});
