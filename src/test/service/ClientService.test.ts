import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/shared/schema";
import { type ApiStub, stub } from "@/test/config/apiStub";
import { orderResponse } from "@/test/config/fixtures";
import {
    calculateRentalCost,
    clearPreReservation,
    clientChangePassword,
    clientOrderCancellation,
    createClientOrder,
    createPreReserveItems,
    extendRentalClientOrder,
    getClientAccountInfo,
    getClientOrderAll,
    getClientOrderDetails,
    patchOrderAddress,
} from "@/service/ClientService";

vi.mock("@/api/shared/schema", () => ({
    getClientInfo: vi.fn(),
    getClientOrders: vi.fn(),
    cancelClientOrder: vi.fn(),
    changeClientPassword: vi.fn(),
    preReserveClientOrder: vi.fn(),
    clearPreReservedClientOrder: vi.fn(),
    calculateRentalCost: vi.fn(),
    createClientOrder: vi.fn(),
    getClientOrderInfo: vi.fn(),
    updateClientOrderAddress: vi.fn(),
    extendClientOrder: vi.fn(),
}));

function respond(fn: unknown, response: ApiStub) {
    stub(fn).mockResolvedValue(response);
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

describe("getClientAccountInfo", () => {
    it("returns the client payload on 200", async () => {
        const client: api.ClientResponseDto = {
            clientId: "550e8400-e29b-41d4-a716-446655440000",
            email: "client@example.com",
            phoneNumber: "+6281234567890",
            firstName: "John",
            lastName: "Doe",
            role: "CLIENT",
        };
        respond(api.getClientInfo, { status: 200, data: client });

        await expect(getClientAccountInfo()).resolves.toEqual(client);
    });

    it("raises when the session is not authorised", async () => {
        respond(api.getClientInfo, { status: 401 });

        await expect(getClientAccountInfo()).rejects.toThrow("Client info failed.");
    });

    it("raises the transport error message when the request never completes", async () => {
        stub(api.getClientInfo).mockRejectedValue(new Error("Network down"));

        await expect(getClientAccountInfo()).rejects.toThrow("Network down");
    });
});

describe("getClientOrderAll", () => {
    it("unwraps the orders array out of the response envelope", async () => {
        const orders = [orderResponse()];
        respond(api.getClientOrders, { status: 200, data: { orders } });

        await expect(getClientOrderAll()).resolves.toEqual(orders);
    });

    it("returns an empty list when the client has no orders", async () => {
        respond(api.getClientOrders, { status: 200, data: { orders: [] } });

        await expect(getClientOrderAll()).resolves.toEqual([]);
    });

    it("raises when the orders cannot be read", async () => {
        respond(api.getClientOrders, { status: 403 });

        await expect(getClientOrderAll()).rejects.toThrow("Client orders failed.");
    });
});

describe("clientOrderCancellation", () => {
    it("sends the order number as the request body", async () => {
        respond(api.cancelClientOrder, { status: 200, data: null });

        await clientOrderCancellation({ orderNumber: "ORD-260408-52BAE" });

        expect(api.cancelClientOrder).toHaveBeenCalledWith(
            expect.objectContaining({ body: { orderNumber: "ORD-260408-52BAE" } }),
        );
    });

    it("raises the server message when the order cannot be cancelled", async () => {
        respond(api.cancelClientOrder, { status: 400, error: { message: "Order already active" } });

        await expect(clientOrderCancellation({ orderNumber: "ORD-260408-52BAE" })).rejects.toThrow(
            "Order already active",
        );
    });
});

describe("clientChangePassword", () => {
    it("sends the current, new and confirmation passwords", async () => {
        respond(api.changeClientPassword, { status: 200, data: null });

        await clientChangePassword({
            currentPassword: "Str0ngP@ss1",
            newPassword: "Str0ngP@ss2",
            confirmationPassword: "Str0ngP@ss2",
        });

        expect(api.changeClientPassword).toHaveBeenCalledWith(
            expect.objectContaining({
                body: {
                    currentPassword: "Str0ngP@ss1",
                    newPassword: "Str0ngP@ss2",
                    confirmationPassword: "Str0ngP@ss2",
                },
            }),
        );
    });

    it("raises the server message when the current password is wrong", async () => {
        respond(api.changeClientPassword, { status: 400, error: { message: "Current password is incorrect" } });

        await expect(
            clientChangePassword({
                currentPassword: "wrong",
                newPassword: "Str0ngP@ss2",
                confirmationPassword: "Str0ngP@ss2",
            }),
        ).rejects.toThrow("Current password is incorrect");
    });
});

describe("pre-reservation", () => {
    const request: api.OrderPreReserveRequestDto = {
        startDate: "2026-04-10T00:00:00.000Z",
        endDate: "2026-04-17T00:00:00.000Z",
        items: [{ itemName: "Sony PlayStation 5", instancesSerialNumbers: ["SN-98765-XYZ"] }],
    };

    it("returns the expiry payload on 200", async () => {
        const reservation: api.PreReservationResponseDto = {
            expiresAt: "2026-04-09T12:15:00.000Z",
            reservedItemSerials: ["SN-98765-XYZ"],
        };
        respond(api.preReserveClientOrder, { status: 200, data: reservation });

        await expect(createPreReserveItems(request)).resolves.toEqual(reservation);
    });

    it("sends the range and the items to reserve", async () => {
        respond(api.preReserveClientOrder, { status: 200, data: { expiresAt: "2026-04-09T12:15:00.000Z" } });

        await createPreReserveItems(request);

        expect(api.preReserveClientOrder).toHaveBeenCalledWith(expect.objectContaining({ body: request }));
    });

    it("raises the server message when an instance is already taken", async () => {
        respond(api.preReserveClientOrder, { status: 400, error: { message: "SN-98765-XYZ is unavailable" } });

        await expect(createPreReserveItems(request)).rejects.toThrow("SN-98765-XYZ is unavailable");
    });

    it("treats 204 as a cleared pre-reservation", async () => {
        respond(api.clearPreReservedClientOrder, { status: 204 });

        await expect(clearPreReservation()).resolves.toBeUndefined();
    });

    it("does not treat a 200 as a cleared pre-reservation", async () => {
        // The spec documents 204 for this endpoint; anything else is out of contract.
        respond(api.clearPreReservedClientOrder, { status: 200 });

        await expect(clearPreReservation()).rejects.toThrow("Clearing pre-reservation is failed.");
    });
});

describe("calculateRentalCost", () => {
    const request = {
        startDate: "2026-04-10T00:00:00.000Z",
        endDate: "2026-04-17T00:00:00.000Z",
        items: [{ itemName: "Sony PlayStation 5", quantity: 2 }],
    };

    it("returns the rental and deposit breakdown on 200", async () => {
        const cost: api.RentalCostCalculationResponseDto = {
            currency: "IDR",
            rentalCost: {
                totalRentalCost: "300000",
                pricingTier: "WEEKLY",
                items: [{ itemName: "Sony PlayStation 5", quantity: 2, unitRentalCost: "150000" }],
            },
            securityDeposit: {
                totalSecurityDeposit: "100000",
                items: [{ itemName: "Sony PlayStation 5", quantity: 2, unitSecurityDeposit: "50000" }],
            },
        };
        respond(api.calculateRentalCost, { status: 200, data: cost });

        await expect(calculateRentalCost(request)).resolves.toEqual(cost);
    });

    it("sends each item as a name and a quantity", async () => {
        respond(api.calculateRentalCost, { status: 200, data: {} });

        await calculateRentalCost(request);

        expect(api.calculateRentalCost).toHaveBeenCalledWith(
            expect.objectContaining({
                body: expect.objectContaining({ items: [{ itemName: "Sony PlayStation 5", quantity: 2 }] }),
            }),
        );
    });

    it("raises the server message when the range is invalid", async () => {
        respond(api.calculateRentalCost, { status: 400, error: { message: "Rental period too short" } });

        await expect(calculateRentalCost(request)).rejects.toThrow("Rental period too short");
    });
});

describe("createClientOrder", () => {
    const request: api.OrderCreateRequestDto = {
        startDate: "2026-04-10T00:00:00.000Z",
        endDate: "2026-04-17T00:00:00.000Z",
        latlng: "-8.409518, 115.188919",
        paymentMethod: "CASH",
        deliveryInfo: { priorityDelivery: false },
        items: [{ itemName: "Sony PlayStation 5", instancesSerialNumbers: ["SN-98765-XYZ"] }],
    };

    it("treats 201 as a created order", async () => {
        respond(api.createClientOrder, { status: 201, data: { orderNumber: "ORD-260408-52BAE" } });

        await expect(createClientOrder(request)).resolves.toEqual({ orderNumber: "ORD-260408-52BAE" });
    });

    it("does not treat a 200 as a created order", async () => {
        // The spec documents 201 for order creation; anything else is out of contract.
        respond(api.createClientOrder, { status: 200, data: { orderNumber: "ORD-260408-52BAE" } });

        await expect(createClientOrder(request)).rejects.toThrow("Order is failed.");
    });

    it("sends the whole order body through untouched", async () => {
        respond(api.createClientOrder, { status: 201, data: null });

        await createClientOrder(request);

        expect(api.createClientOrder).toHaveBeenCalledWith(expect.objectContaining({ body: request }));
    });

    it("raises the server message when an item became unavailable", async () => {
        respond(api.createClientOrder, { status: 404, error: { message: "Instance no longer available" } });

        await expect(createClientOrder(request)).rejects.toThrow("Instance no longer available");
    });
});

describe("getClientOrderDetails", () => {
    it("sends the order number as a path parameter", async () => {
        respond(api.getClientOrderInfo, { status: 200, data: orderResponse() });

        await getClientOrderDetails({ orderNumber: "ORD-260408-52BAE" });

        expect(api.getClientOrderInfo).toHaveBeenCalledWith(
            expect.objectContaining({ path: { orderNumber: "ORD-260408-52BAE" } }),
        );
    });

    it("raises when the order belongs to somebody else", async () => {
        respond(api.getClientOrderInfo, { status: 403 });

        await expect(getClientOrderDetails({ orderNumber: "ORD-260408-52BAE" })).rejects.toThrow(
            "Fetching client order info failed.",
        );
    });
});

describe("patchOrderAddress", () => {
    it("sends the order number and coordinates as query parameters", async () => {
        respond(api.updateClientOrderAddress, { status: 200, data: null });

        await patchOrderAddress({ orderNumber: "ORD-260408-52BAE", latlng: "-8.409518, 115.188919" });

        expect(api.updateClientOrderAddress).toHaveBeenCalledWith(
            expect.objectContaining({
                query: { orderNumber: "ORD-260408-52BAE", latlng: "-8.409518, 115.188919" },
            }),
        );
    });

    it("raises the server message when the address is rejected", async () => {
        respond(api.updateClientOrderAddress, { status: 400, error: { message: "Address outside delivery zone" } });

        await expect(patchOrderAddress({ orderNumber: "ORD-260408-52BAE", latlng: "0, 0" })).rejects.toThrow(
            "Address outside delivery zone",
        );
    });
});

describe("extendRentalClientOrder", () => {
    it("sends the order number and the extra days", async () => {
        respond(api.extendClientOrder, { status: 200, data: null });

        await extendRentalClientOrder({ orderNumber: "ORD-260408-52BAE", extraDays: 3 });

        expect(api.extendClientOrder).toHaveBeenCalledWith(
            expect.objectContaining({ body: { orderNumber: "ORD-260408-52BAE", extraDays: 3 } }),
        );
    });

    it("raises the server message when the extension is not possible", async () => {
        respond(api.extendClientOrder, { status: 400, error: { message: "Item reserved by another order" } });

        await expect(extendRentalClientOrder({ orderNumber: "ORD-260408-52BAE", extraDays: 3 })).rejects.toThrow(
            "Item reserved by another order",
        );
    });
});

describe("default failure messages", () => {
    const calls: [string, unknown, () => Promise<unknown>, string][] = [
        [
            "clientOrderCancellation",
            api.cancelClientOrder,
            () => clientOrderCancellation({ orderNumber: "ORD-260408-52BAE" }),
            "Order cancellation failed.",
        ],
        [
            "clientChangePassword",
            api.changeClientPassword,
            () =>
                clientChangePassword({
                    currentPassword: "Str0ngP@ss1",
                    newPassword: "Str0ngP@ss2",
                    confirmationPassword: "Str0ngP@ss2",
                }),
            "Change password failed.",
        ],
        [
            "createPreReserveItems",
            api.preReserveClientOrder,
            () =>
                createPreReserveItems({
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                    items: [],
                }),
            "Pre-reserve item is failed.",
        ],
        [
            "calculateRentalCost",
            api.calculateRentalCost,
            () =>
                calculateRentalCost({
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                    items: [],
                }),
            "Calculation of rental cost is failed.",
        ],
        [
            "patchOrderAddress",
            api.updateClientOrderAddress,
            () => patchOrderAddress({ orderNumber: "ORD-260408-52BAE", latlng: "-8.4, 115.1" }),
            "Failed to change order address",
        ],
        [
            "extendRentalClientOrder",
            api.extendClientOrder,
            () => extendRentalClientOrder({ orderNumber: "ORD-260408-52BAE", extraDays: 3 }),
            "Failed to extend order period",
        ],
    ];

    it.each(calls)("%s raises its own default when the API reports no reason", async (_name, apiFn, run, message) => {
        respond(apiFn, { status: 400 });

        await expect(run()).rejects.toThrow(message);
    });
});

describe("transport failures", () => {
    const calls: [string, unknown, () => Promise<unknown>][] = [
        ["getClientOrderAll", api.getClientOrders, () => getClientOrderAll()],
        [
            "clientOrderCancellation",
            api.cancelClientOrder,
            () => clientOrderCancellation({ orderNumber: "ORD-260408-52BAE" }),
        ],
        [
            "clientChangePassword",
            api.changeClientPassword,
            () =>
                clientChangePassword({
                    currentPassword: "Str0ngP@ss1",
                    newPassword: "Str0ngP@ss2",
                    confirmationPassword: "Str0ngP@ss2",
                }),
        ],
        [
            "createPreReserveItems",
            api.preReserveClientOrder,
            () =>
                createPreReserveItems({
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                    items: [],
                }),
        ],
        ["clearPreReservation", api.clearPreReservedClientOrder, () => clearPreReservation()],
        [
            "calculateRentalCost",
            api.calculateRentalCost,
            () =>
                calculateRentalCost({
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                    items: [],
                }),
        ],
        [
            "createClientOrder",
            api.createClientOrder,
            () =>
                createClientOrder({
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                    latlng: "-8.409518, 115.188919",
                    paymentMethod: "CASH",
                    deliveryInfo: { priorityDelivery: false },
                    items: [],
                }),
        ],
        [
            "getClientOrderDetails",
            api.getClientOrderInfo,
            () => getClientOrderDetails({ orderNumber: "ORD-260408-52BAE" }),
        ],
        [
            "patchOrderAddress",
            api.updateClientOrderAddress,
            () => patchOrderAddress({ orderNumber: "ORD-260408-52BAE", latlng: "-8.4, 115.1" }),
        ],
        [
            "extendRentalClientOrder",
            api.extendClientOrder,
            () => extendRentalClientOrder({ orderNumber: "ORD-260408-52BAE", extraDays: 3 }),
        ],
    ];

    it.each(calls)("%s reports the transport error rather than swallowing it", async (_name, apiFn, run) => {
        stub(apiFn).mockRejectedValue(new Error("Network down"));

        await expect(run()).rejects.toThrow("Network down");
    });
});
