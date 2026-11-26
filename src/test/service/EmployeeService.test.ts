import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/shared/schema";
import { type ApiStub, stub } from "@/test/config/apiStub";
import { orderResponse, selectedOrder } from "@/test/config/fixtures";
import {
    deleteAdminOrder,
    deleteManyOrders,
    getAdminAccountInfo,
    getAdminAllOrders,
    patchAdminOrderStatus,
    patchManyOrderStatuses,
    searchAllOrders,
} from "@/service/EmployeeService";

vi.mock("@/api/shared/schema", () => ({
    getEmployeeInfo: vi.fn(),
    getAllOrders: vi.fn(),
    updateOrderStatus: vi.fn(),
    deleteOrder: vi.fn(),
    searchOrders: vi.fn(),
}));

function respond(fn: unknown, response: ApiStub) {
    stub(fn).mockResolvedValue(response);
}

/** Resolves 200 for the listed order numbers and 500 for every other one. */
function succeedOnlyFor(fn: unknown, orderNumbers: string[]) {
    stub(fn).mockImplementation(({ query, body }) => {
        const orderNumber = query?.orderNumber ?? body?.orderNumber;
        return Promise.resolve(
            orderNumbers.includes(orderNumber)
                ? { status: 200, data: null }
                : { status: 500, error: { message: "nope" } },
        );
    });
}

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("getAdminAccountInfo", () => {
    it("returns the employee payload on 200", async () => {
        respond(api.getEmployeeInfo, { status: 200, data: { role: "ADMIN" } });

        await expect(getAdminAccountInfo()).resolves.toEqual({ role: "ADMIN" });
    });

    it("raises when the employee session is rejected", async () => {
        respond(api.getEmployeeInfo, { status: 401 });

        await expect(getAdminAccountInfo()).rejects.toThrow("Admin info failed.");
    });
});

describe("getAdminAllOrders", () => {
    it("unwraps the orders array out of the response envelope", async () => {
        const orders = [orderResponse({ status: "PLACED" })];
        respond(api.getAllOrders, { status: 200, data: { orders } });

        await expect(getAdminAllOrders({ status: "PLACED" })).resolves.toEqual(orders);
    });

    it("forwards the status filter and the keyset pagination cursor", async () => {
        respond(api.getAllOrders, { status: 200, data: { orders: [] } });

        await getAdminAllOrders({
            status: "ACTIVE",
            lastId: "550e8400-e29b-41d4-a716-446655440000",
            lastStartDate: "2026-04-10T00:00:00.000Z",
            size: 20,
            dateSort: "DESC",
        });

        expect(api.getAllOrders).toHaveBeenCalledWith(
            expect.objectContaining({
                query: {
                    status: "ACTIVE",
                    lastId: "550e8400-e29b-41d4-a716-446655440000",
                    lastStartDate: "2026-04-10T00:00:00.000Z",
                    size: 20,
                    dateSort: "DESC",
                },
            }),
        );
    });

    it("sends no cursor on the first page", async () => {
        respond(api.getAllOrders, { status: 200, data: { orders: [] } });

        await getAdminAllOrders({ status: "ACTIVE" });

        expect(api.getAllOrders).toHaveBeenCalledWith(
            expect.objectContaining({
                query: expect.objectContaining({ lastId: undefined, lastStartDate: undefined }),
            }),
        );
    });

    it("raises when the orders cannot be read", async () => {
        respond(api.getAllOrders, { status: 403 });

        await expect(getAdminAllOrders({ status: "ACTIVE" })).rejects.toThrow("Failed to receive all orders.");
    });
});

describe("patchAdminOrderStatus", () => {
    it("sends the order number and the new status as query parameters", async () => {
        respond(api.updateOrderStatus, { status: 200, data: null });

        await patchAdminOrderStatus({ orderNumber: "ORD-260408-52BAE", status: "DELIVERING" });

        expect(api.updateOrderStatus).toHaveBeenCalledWith(
            expect.objectContaining({ query: { orderNumber: "ORD-260408-52BAE", status: "DELIVERING" } }),
        );
    });

    it("raises when the transition is refused", async () => {
        respond(api.updateOrderStatus, { status: 400, error: { message: "Illegal transition" } });

        await expect(patchAdminOrderStatus({ orderNumber: "ORD-260408-52BAE", status: "COMPLETED" })).rejects.toThrow(
            "Failed to patch order status.",
        );
    });
});

describe("patchManyOrderStatuses", () => {
    const selectedItems = [
        selectedOrder({ orderId: "ORD-1", orderVersion: 1 }),
        selectedOrder({ orderId: "ORD-2", orderVersion: 2 }),
        selectedOrder({ orderId: "ORD-3", orderVersion: 3 }),
    ];
    const reasonText = "Client requested an early return";

    it("updates every selected order to the same status", async () => {
        respond(api.updateOrderStatus, { status: 200, data: null });

        await patchManyOrderStatuses({ selectedItems, nextStatus: "RETURNING", reasonText });

        expect(api.updateOrderStatus).toHaveBeenCalledTimes(3);
        expect(api.updateOrderStatus).toHaveBeenCalledWith(
            expect.objectContaining({
                query: { orderNumber: "ORD-2", status: "RETURNING", reason: reasonText, expectedVersion: 2 },
            }),
        );
    });

    it("reports how many updates failed", async () => {
        succeedOnlyFor(api.updateOrderStatus, ["ORD-1"]);

        await expect(patchManyOrderStatuses({ selectedItems, nextStatus: "RETURNING", reasonText })).rejects.toThrow(
            "2 order status update(s) failed.",
        );
    });

    it("still attempts every order when one of them fails", async () => {
        succeedOnlyFor(api.updateOrderStatus, ["ORD-1"]);

        await expect(patchManyOrderStatuses({ selectedItems, nextStatus: "RETURNING", reasonText })).rejects.toThrow();

        expect(api.updateOrderStatus).toHaveBeenCalledTimes(3);
    });

    it("does nothing when the selection is empty", async () => {
        await expect(
            patchManyOrderStatuses({ selectedItems: [], nextStatus: "RETURNING", reasonText }),
        ).resolves.toEqual([]);

        expect(api.updateOrderStatus).not.toHaveBeenCalled();
    });
});

describe("deleteAdminOrder", () => {
    it("sends the order number as the request body", async () => {
        respond(api.deleteOrder, { status: 200, data: null });

        await deleteAdminOrder({ orderNumber: "ORD-260408-52BAE" });

        expect(api.deleteOrder).toHaveBeenCalledWith(
            expect.objectContaining({ body: { orderNumber: "ORD-260408-52BAE" } }),
        );
    });

    it("raises when the order cannot be deleted", async () => {
        respond(api.deleteOrder, { status: 404 });

        await expect(deleteAdminOrder({ orderNumber: "ORD-260408-52BAE" })).rejects.toThrow("Failed to delete order.");
    });
});

describe("deleteManyOrders", () => {
    const selectedItems = [selectedOrder({ orderId: "ORD-1" }), selectedOrder({ orderId: "ORD-2" })];

    it("deletes every selected order", async () => {
        respond(api.deleteOrder, { status: 200, data: null });

        await deleteManyOrders({ selectedItems });

        expect(api.deleteOrder).toHaveBeenCalledTimes(2);
    });

    it("reports how many deletions failed", async () => {
        succeedOnlyFor(api.deleteOrder, ["ORD-1"]);

        await expect(deleteManyOrders({ selectedItems })).rejects.toThrow("1 delete operation failed.");
    });

    it("does nothing when the selection is empty", async () => {
        await expect(deleteManyOrders({ selectedItems: [] })).resolves.toEqual([]);

        expect(api.deleteOrder).not.toHaveBeenCalled();
    });
});

describe("searchAllOrders", () => {
    it("forwards the search query and returns the matches", async () => {
        const matches = [orderResponse()];
        respond(api.searchOrders, { status: 200, data: matches });

        await expect(searchAllOrders({ query: "ORD-2604" })).resolves.toEqual(matches);
        expect(api.searchOrders).toHaveBeenCalledWith(expect.objectContaining({ query: { query: "ORD-2604" } }));
    });

    it("raises when the search fails", async () => {
        respond(api.searchOrders, { status: 500 });

        await expect(searchAllOrders({ query: "ORD-2604" })).rejects.toThrow("Search orders failed.");
    });
});

describe("transport failures", () => {
    const calls: [string, unknown, () => Promise<unknown>][] = [
        ["getAdminAccountInfo", api.getEmployeeInfo, () => getAdminAccountInfo()],
        ["getAdminAllOrders", api.getAllOrders, () => getAdminAllOrders({ status: "ACTIVE" })],
        [
            "patchAdminOrderStatus",
            api.updateOrderStatus,
            () => patchAdminOrderStatus({ orderNumber: "ORD-260408-52BAE", status: "ACTIVE" }),
        ],
        ["deleteAdminOrder", api.deleteOrder, () => deleteAdminOrder({ orderNumber: "ORD-260408-52BAE" })],
        ["searchAllOrders", api.searchOrders, () => searchAllOrders({ query: "ORD" })],
    ];

    it.each(calls)("%s reports the transport error rather than swallowing it", async (_name, apiFn, run) => {
        stub(apiFn).mockRejectedValue(new Error("Network down"));

        await expect(run()).rejects.toThrow("Network down");
    });
});
