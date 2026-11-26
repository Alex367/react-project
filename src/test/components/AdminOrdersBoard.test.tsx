import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import AdminOrdersMainContent from "@/components/adminOrders/AdminOrdersMainContent";
import { orderResponse } from "@/test/config/fixtures";

type LaneData = { orders: api.OrderResponseDto[]; hasNextPage: boolean };

const { lanes, calls } = vi.hoisted(() => ({
    lanes: {} as Record<string, LaneData>,
    calls: [] as { status: string; dateSort?: string }[],
}));

vi.mock("@/hooks/useOrdersByStatus", () => ({
    useOrdersByStatus: (query: { status: string; dateSort?: string }) => {
        calls.push(query);
        const lane = lanes[query.status] ?? { orders: [], hasNextPage: false };
        return {
            isPending: false,
            orders: lane.orders,
            hasNextPage: lane.hasNextPage,
            fetchNextPage: vi.fn(),
            isFetching: false,
            isFetchingNextPage: false,
        };
    },
}));
vi.mock("@/hooks/useInfoUser", () => ({
    useInfoUser: () => ({ data: { role: "ADMIN" }, isPending: false }),
}));

function active(orderNumber: string, processingState: api.OrderProcessingStateEnum = "NORMAL") {
    return orderResponse({ orderNumber, status: "ACTIVE", processingState });
}

function renderBoard() {
    return render(
        <MemoryRouter>
            <AdminOrdersMainContent />
        </MemoryRouter>,
    );
}

function focusButton(status: string) {
    return screen.getByRole("button", { name: `Focus ${status} lane` });
}

function filterButton(name: RegExp) {
    return within(screen.getByRole("group", { name: "Filter by processing state" })).getByRole("button", { name });
}

/** The lane column an element sits in, found from its heading. */
function laneOf(status: string) {
    return screen.getByRole("heading", { level: 3, name: status }).closest("div.h-full") as HTMLElement;
}

function sortButton(status: string) {
    return within(laneOf(status)).getByRole("button", { name: /Sort by start date/ });
}

beforeEach(() => {
    for (const key of Object.keys(lanes)) delete lanes[key];
    calls.length = 0;
    lanes.PLACED = { orders: [orderResponse({ orderNumber: "ORD-P-1", status: "PLACED" })], hasNextPage: true };
    lanes.ACTIVE = {
        orders: [active("ORD-A-1"), active("ORD-A-2", "ON_HOLD"), active("ORD-A-3", "ON_HOLD")],
        hasNextPage: false,
    };
});

afterEach(cleanup);

describe("orders board lane focus", () => {
    it("shows one lane on its own and hides the others", () => {
        renderBoard();

        fireEvent.click(focusButton("ACTIVE"));

        expect(focusButton("ACTIVE").getAttribute("aria-pressed")).toBe("true");
        expect(screen.getByRole("group", { name: "Filter by processing state" })).toBeTruthy();
        expect(laneOf("ACTIVE").className).not.toContain("hidden");
        expect(laneOf("PLACED").className).toContain("hidden");
    });

    it("returns to the full board from the same button or with Esc", () => {
        renderBoard();

        fireEvent.click(focusButton("ACTIVE"));
        fireEvent.click(focusButton("ACTIVE"));
        expect(screen.queryByRole("group", { name: "Filter by processing state" })).toBeNull();

        fireEvent.click(focusButton("ACTIVE"));
        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByRole("group", { name: "Filter by processing state" })).toBeNull();
        expect(laneOf("PLACED").className).not.toContain("hidden");
    });

    it("leaves Esc to an open dialog or a key already handled", () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));

        const dialog = document.createElement("div");
        dialog.setAttribute("role", "dialog");
        document.body.appendChild(dialog);
        fireEvent.keyDown(dialog, { key: "Escape" });

        const handled = document.createElement("div");
        handled.addEventListener("keydown", (event) => event.preventDefault());
        document.body.appendChild(handled);
        fireEvent.keyDown(handled, { key: "Escape" });

        expect(screen.getByRole("group", { name: "Filter by processing state" })).toBeTruthy();
        dialog.remove();
        handled.remove();
    });

    it("keeps Esc inside an open sort menu, then leaves focus on the next one", async () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));

        fireEvent.click(sortButton("ACTIVE"));
        const option = (await screen.findAllByRole("menuitemradio"))[0];
        fireEvent.keyDown(option, { key: "Escape" });
        expect(screen.getByRole("group", { name: "Filter by processing state" })).toBeTruthy();

        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByRole("group", { name: "Filter by processing state" })).toBeNull();
    });

    it("hands keyboard focus back to the lane when Esc removes the filter row", () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));

        const onHold = filterButton(/^On hold/);
        onHold.focus();
        fireEvent.keyDown(onHold, { key: "Escape" });

        expect(document.activeElement).toBe(focusButton("ACTIVE"));
    });

    it("narrows the focused lane to held orders and counts each state", () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));

        expect(filterButton(/^All 3$/)).toBeTruthy();
        expect(filterButton(/^On hold 2$/)).toBeTruthy();
        expect(filterButton(/^Failed 0$/)).toBeTruthy();
        expect(screen.queryByText("Counts cover the loaded orders only.")).toBeNull();

        fireEvent.click(filterButton(/^On hold/));

        expect(filterButton(/^On hold/).getAttribute("aria-pressed")).toBe("true");
        expect(screen.queryByText("#ORD-A-1")).toBeNull();
        expect(screen.getByText("#ORD-A-2")).toBeTruthy();
        expect(screen.getByText("#ORD-A-3")).toBeTruthy();
    });

    it("says when no loaded order matches", () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));

        fireEvent.click(filterButton(/^Failed/));

        expect(screen.getByText("No failed orders")).toBeTruthy();
    });

    it("warns that the filter only sees loaded orders while more are left", () => {
        renderBoard();

        fireEvent.click(focusButton("PLACED"));

        expect(screen.getByText("Counts cover the loaded orders only.")).toBeTruthy();
    });

    it("keeps a selection the filter hides, and says it is off screen", () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));

        const card = screen.getByText("#ORD-A-1").closest("div.rounded-medium") as HTMLElement;
        fireEvent.click(within(card).getByRole("checkbox"));
        fireEvent.click(filterButton(/^On hold/));

        expect(screen.getByText("1 selected order is not shown here.")).toBeTruthy();
        expect(screen.getByRole("button", { name: /Delete \(1\)/ })).toBeTruthy();
    });

    it("starts every focus unfiltered", () => {
        renderBoard();
        fireEvent.click(focusButton("ACTIVE"));
        fireEvent.click(filterButton(/^On hold/));

        fireEvent.click(focusButton("ACTIVE"));
        fireEvent.click(focusButton("ACTIVE"));

        expect(filterButton(/^All/).getAttribute("aria-pressed")).toBe("true");
    });

    it("keeps a hidden lane's sort through focus, since no lane is remounted", () => {
        renderBoard();

        fireEvent.click(sortButton("PLACED"));
        fireEvent.click(screen.getByRole("menuitemradio", { name: "Latest start first" }));
        fireEvent.click(focusButton("ACTIVE"));
        fireEvent.keyDown(document, { key: "Escape" });

        const placedCalls = calls.filter((call) => call.status === "PLACED");
        expect(placedCalls.at(-1)?.dateSort).toBe("DESC");
        expect(sortButton("PLACED").getAttribute("aria-label")).toContain("Latest start first");
    });
});

describe("orders board lane sort defaults", () => {
    it("queues work lanes earliest start first, the rest latest first", () => {
        renderBoard();

        const firstSortOf = (status: string) => calls.find((call) => call.status === status)?.dateSort;
        expect(firstSortOf("PLACED")).toBe("ASC");
        expect(firstSortOf("DELIVERING")).toBe("ASC");
        expect(firstSortOf("ACTIVE")).toBe("DESC");
        expect(firstSortOf("RETURNING")).toBe("DESC");
        expect(firstSortOf("COMPLETED")).toBe("DESC");
        expect(firstSortOf("CANCELLED")).toBe("DESC");
    });
});

describe("orders board lane count", () => {
    it("marks a count that more pages may add to", () => {
        renderBoard();

        expect(within(laneOf("PLACED")).getByText("1+")).toBeTruthy();
        expect(within(laneOf("ACTIVE")).getByText("3")).toBeTruthy();
    });
});
