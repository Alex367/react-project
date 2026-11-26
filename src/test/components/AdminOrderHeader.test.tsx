import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import AdminOrderHeader from "@/components/adminOrderDetail/AdminOrderHeader";
import { orderResponse } from "@/test/config/fixtures";

const { userState } = vi.hoisted(() => ({ userState: { role: "ADMIN" } }));

vi.mock("@/hooks/useInfoUser", () => ({
    useInfoUser: () => ({ data: { role: userState.role }, isPending: false }),
}));
// The dialogs have their own requests; here it only matters which one the menu opens.
vi.mock("@/components/adminOrders/PauseOrder", () => ({ default: () => <p>Pause dialog</p> }));
vi.mock("@/components/adminOrders/FailedOrder", () => ({ default: () => <p>Failed dialog</p> }));
vi.mock("@/components/adminOrders/ResumeOrder", () => ({ default: () => <p>Resume dialog</p> }));
vi.mock("@/components/adminOrders/UndoOrder", () => ({ default: () => <p>Undo dialog</p> }));

function renderHeader({
    order = orderResponse({ status: "DELIVERING", processingState: "NORMAL" }),
    role = "ADMIN",
    canDelete = false,
    onDelete = vi.fn(),
}: { order?: api.OrderResponseDto; role?: string; canDelete?: boolean; onDelete?: () => void } = {}) {
    userState.role = role;
    return render(
        <MemoryRouter>
            <AdminOrderHeader order={order} history={[]} canDelete={canDelete} onDelete={onDelete} />
        </MemoryRouter>,
    );
}

function openMenu() {
    fireEvent.click(screen.getByRole("button", { name: "Manage order" }));
}

function menuItem(name: string) {
    return screen.getByRole("menuitem", { name: new RegExp(`^${name}`) });
}

afterEach(cleanup);

describe("AdminOrderHeader", () => {
    it("names the order it is about", () => {
        renderHeader();

        expect(screen.getByRole("heading", { level: 1, name: "Order ORD-260408-52BAE" })).toBeTruthy();
    });

    it("keeps Undo out of an admin's menu", () => {
        renderHeader({ role: "ADMIN" });
        openMenu();

        expect(menuItem("Pause")).toBeTruthy();
        expect(screen.queryByRole("menuitem", { name: /^Undo last change/ })).toBeNull();
    });

    it("opens the dialog of the item picked", () => {
        renderHeader({ role: "OWNER" });
        openMenu();

        fireEvent.click(menuItem("Pause"));

        expect(screen.getByText("Pause dialog")).toBeTruthy();
    });

    it("offers Delete only once the order is closed", () => {
        renderHeader({ canDelete: false });
        openMenu();

        expect(menuItem("Delete order").getAttribute("aria-disabled")).toBe("true");
    });

    it("hands Delete to the page, which owns the confirmation", () => {
        const onDelete = vi.fn();
        renderHeader({
            order: orderResponse({ status: "COMPLETED", processingState: "NORMAL" }),
            canDelete: true,
            onDelete,
        });
        openMenu();

        fireEvent.click(menuItem("Delete order"));

        expect(onDelete).toHaveBeenCalledOnce();
    });

    it("puts the Resume of a held order right in its banner", () => {
        renderHeader({ order: orderResponse({ status: "DELIVERING", processingState: "ON_HOLD" }) });

        fireEvent.click(screen.getByRole("button", { name: "Resume" }));

        expect(screen.getByText("Resume dialog")).toBeTruthy();
    });
});
