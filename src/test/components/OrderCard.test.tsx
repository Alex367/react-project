import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import OrderCard from "@/components/adminOrders/OrderCard";
import { orderResponse } from "@/test/config/fixtures";

afterEach(cleanup);

describe("OrderCard", () => {
    it("names the client, so one order can be told from another", () => {
        render(
            <MemoryRouter>
                <OrderCard order={orderResponse()} selectedItems={[]} setSelectedItems={vi.fn()} />
            </MemoryRouter>,
        );

        expect(screen.getByText("#ORD-260408-52BAE")).toBeTruthy();
        expect(screen.getByText("Maria Kovalenko")).toBeTruthy();
    });
});
