import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/shared/schema";
import { type ApiStub, stub } from "@/test/config/apiStub";
import {
    checkWarehouseAddress,
    createItem,
    createItemInstance,
    createNewInstance,
    deleteEntireItem,
    deleteOrder,
    deleteWarehouseAddress,
    getClientInfo,
    getEntireItemAnalytics,
    getInstancesKPI,
    getOrderInfo,
    itemInstanceDelete,
    itemInstanceToggle,
    setWarehouseAddress,
    updateContacts,
    updateEntireItem,
    updateFilesItem,
    updateItemInstanceSerialNumber,
} from "@/service/AdminService";

vi.mock("@/api/shared/schema", () => ({
    createItem: vi.fn(),
    createItemInstance: vi.fn(),
    deleteOrder: vi.fn(),
    toggleItemInstance: vi.fn(),
    deleteItemInstance: vi.fn(),
    updateItemInstance: vi.fn(),
    deleteItem: vi.fn(),
    updateItem: vi.fn(),
    updateItemFiles: vi.fn(),
    getItemAnalytics: vi.fn(),
    getItemInstancesKpi: vi.fn(),
    updateSupportContacts: vi.fn(),
    getOrderInfo: vi.fn(),
    getClientAccountInfo: vi.fn(),
    setWarehouseAddress: vi.fn(),
    checkWarehouseAddress: vi.fn(),
    deleteWarehouseAddress: vi.fn(),
}));

const itemDto: api.ItemCreateRequestDto = {
    name: "Sony PlayStation 5",
    description: "Next-gen gaming console",
    category: "ENTERTAINMENT",
    deliveryTariff: "SMALL",
    pricings: [
        {
            currency: "IDR",
            pricePerWeek: "150000",
            pricePerMonth: "500000",
            pricePerTwoMonths: "900000",
            pricePerThreeMonths: "1200000",
        },
    ],
    instances: ["SN-001"],
};

function respond(fn: unknown, response: ApiStub) {
    stub(fn).mockResolvedValue(response);
}

function pngFile(name: string) {
    return new File([new Uint8Array([1, 2, 3])], name, { type: "image/png" });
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

describe("createItem", () => {
    it("reports success on 201", async () => {
        respond(api.createItem, { status: 201 });

        await expect(createItem({ dto: itemDto, files: [pngFile("front.png")] })).resolves.toEqual({
            httpStatus: 201,
            message: "Item created successfully.",
            data: null,
        });
    });

    it("sends the dto as a JSON part and the files as binary parts", async () => {
        respond(api.createItem, { status: 201 });

        await createItem({ dto: itemDto, files: [pngFile("front.png"), pngFile("back.png")] });

        const body = stub(api.createItem).mock.calls[0][0].body;
        expect(body.dto.type).toBe("application/json");
        await expect(body.dto.text()).resolves.toBe(JSON.stringify(itemDto));
        expect(body.files.map((file: File) => file.name)).toEqual(["front.png", "back.png"]);
    });

    it("returns the server status and message instead of throwing when the name is taken", async () => {
        respond(api.createItem, { status: 409, error: { message: "Item already exists" } });

        await expect(createItem({ dto: itemDto, files: [] })).resolves.toEqual({
            httpStatus: 409,
            message: "Item already exists",
            data: null,
        });
    });

    it("falls back to a default message when the API reports no reason", async () => {
        respond(api.createItem, { status: 400 });

        await expect(createItem({ dto: itemDto, files: [] })).resolves.toEqual({
            httpStatus: 400,
            message: "Item creation failed.",
            data: null,
        });
    });

    it("maps a transport failure to a 500 result instead of throwing", async () => {
        stub(api.createItem).mockRejectedValue(new Error("Network down"));

        await expect(createItem({ dto: itemDto, files: [] })).resolves.toEqual({
            httpStatus: 500,
            message: "An unexpected error occurred.",
            data: null,
        });
    });
});

describe("createItemInstance", () => {
    it("reports success on 201", async () => {
        respond(api.createItemInstance, { status: 201 });

        await expect(createItemInstance({ name: "Sony PlayStation 5", serialNumber: "SN-98765-XYZ" })).resolves.toEqual(
            {
                httpStatus: 201,
                message: "Item instance created successfully.",
                data: null,
            },
        );
    });

    it("returns the conflict message when the serial number is taken", async () => {
        respond(api.createItemInstance, { status: 409, error: { message: "Serial number already exists" } });

        const result = await createItemInstance({ name: "Sony PlayStation 5", serialNumber: "SN-98765-XYZ" });

        expect(result.httpStatus).toBe(409);
        expect(result.message).toBe("Serial number already exists");
    });

    it("falls back to a default message when the API reports no reason", async () => {
        respond(api.createItemInstance, { status: 400 });

        const result = await createItemInstance({ name: "Sony PlayStation 5", serialNumber: "SN-98765-XYZ" });

        expect(result.message).toBe("Item instance creation failed.");
    });

    it("maps a transport failure to a 500 result instead of throwing", async () => {
        stub(api.createItemInstance).mockRejectedValue(new Error("Network down"));

        await expect(createItemInstance({ name: "Sony PlayStation 5", serialNumber: "SN-98765-XYZ" })).resolves.toEqual(
            { httpStatus: 500, message: "An unexpected error occurred.", data: null },
        );
    });
});

describe("deleteOrder", () => {
    it("reports success on 200", async () => {
        respond(api.deleteOrder, { status: 200 });

        await expect(deleteOrder({ orderNumber: "ORD-260408-52BAE" })).resolves.toEqual({
            httpStatus: 200,
            message: "Order deleted successfully.",
            data: null,
        });
    });

    it("returns the server message when the order is gone", async () => {
        respond(api.deleteOrder, { status: 404, error: { message: "Order not found" } });

        const result = await deleteOrder({ orderNumber: "ORD-260408-52BAE" });

        expect(result).toEqual({ httpStatus: 404, message: "Order not found", data: null });
    });

    it("falls back to a default message when the API reports no reason", async () => {
        respond(api.deleteOrder, { status: 400 });

        const result = await deleteOrder({ orderNumber: "ORD-260408-52BAE" });

        expect(result.message).toBe("Order deletion failed.");
    });

    it("maps a transport failure to a 500 result instead of throwing", async () => {
        stub(api.deleteOrder).mockRejectedValue(new Error("Network down"));

        await expect(deleteOrder({ orderNumber: "ORD-260408-52BAE" })).resolves.toEqual({
            httpStatus: 500,
            message: "An unexpected error occurred.",
            data: null,
        });
    });
});

describe("warehouse address", () => {
    it("treats 201 as a stored address", async () => {
        respond(api.setWarehouseAddress, { status: 201 });

        await expect(setWarehouseAddress({ latlng: "-8.409518, 115.188919" })).resolves.toEqual({
            httpStatus: 201,
            message: "Warehouse address set successfully.",
            data: null,
        });
    });

    it("surfaces a geocoding outage as the service error message", async () => {
        respond(api.setWarehouseAddress, { status: 503, error: { message: "Geocoding unavailable" } });

        const result = await setWarehouseAddress({ latlng: "-8.409518, 115.188919" });

        expect(result).toEqual({ httpStatus: 503, message: "Geocoding unavailable", data: null });
    });

    it("returns the existence flag the API reports", async () => {
        respond(api.checkWarehouseAddress, { status: 200, data: { addressExists: true } });

        await expect(checkWarehouseAddress()).resolves.toEqual({
            httpStatus: 200,
            message: "Warehouse address status checked successfully.",
            data: { addressExists: true },
        });
    });

    it("reports no address when a 200 carries no payload", async () => {
        respond(api.checkWarehouseAddress, { status: 200, data: undefined });

        const result = await checkWarehouseAddress();

        expect(result.data).toEqual({ addressExists: false });
    });

    it("reports no address when the check is rejected", async () => {
        respond(api.checkWarehouseAddress, { status: 403, error: { message: "Forbidden" } });

        const result = await checkWarehouseAddress();

        expect(result.httpStatus).toBe(403);
        expect(result.data).toEqual({ addressExists: false });
    });

    it("falls back to default messages when the API reports no reason", async () => {
        respond(api.setWarehouseAddress, { status: 400 });
        respond(api.checkWarehouseAddress, { status: 400 });
        respond(api.deleteWarehouseAddress, { status: 400 });

        await expect(setWarehouseAddress({ latlng: "-8.4, 115.1" })).resolves.toMatchObject({
            message: "Failed to set warehouse address.",
        });
        await expect(checkWarehouseAddress()).resolves.toMatchObject({
            message: "Failed to check warehouse address status.",
        });
        await expect(deleteWarehouseAddress()).resolves.toMatchObject({
            message: "Failed to delete warehouse address.",
        });
    });

    it("reports an error status when the check never completes", async () => {
        stub(api.checkWarehouseAddress).mockRejectedValue(new Error("Network down"));

        const result = await checkWarehouseAddress();

        expect(result.httpStatus).toBe("ERROR");
        expect(result.data).toEqual({ addressExists: false });
    });

    it("treats 200 as a deleted address", async () => {
        respond(api.deleteWarehouseAddress, { status: 200 });

        await expect(deleteWarehouseAddress()).resolves.toEqual({
            httpStatus: 200,
            message: "Warehouse address deleted successfully.",
            data: null,
        });
    });

    it("returns the server message when there is no address to delete", async () => {
        respond(api.deleteWarehouseAddress, { status: 404, error: { message: "No warehouse address set" } });

        await expect(deleteWarehouseAddress()).resolves.toEqual({
            httpStatus: 404,
            message: "No warehouse address set",
            data: null,
        });
    });

    it("maps a transport failure while setting the address to a 500 result", async () => {
        stub(api.setWarehouseAddress).mockRejectedValue(new Error("Network down"));

        await expect(setWarehouseAddress({ latlng: "-8.409518, 115.188919" })).resolves.toMatchObject({
            httpStatus: 500,
        });
    });

    it("maps a transport failure while deleting the address to a 500 result", async () => {
        stub(api.deleteWarehouseAddress).mockRejectedValue(new Error("Network down"));

        await expect(deleteWarehouseAddress()).resolves.toMatchObject({ httpStatus: 500 });
    });
});

describe("itemInstanceToggle", () => {
    it("sends the serial number as the request body", async () => {
        respond(api.toggleItemInstance, { status: 200, data: { enabled: false } });

        await itemInstanceToggle({ serialNumber: "SN-98765-XYZ" });

        expect(api.toggleItemInstance).toHaveBeenCalledWith(
            expect.objectContaining({ body: { serialNumber: "SN-98765-XYZ" } }),
        );
    });

    it("raises the server message when the instance cannot be toggled", async () => {
        respond(api.toggleItemInstance, { status: 400, error: { message: "Instance is rented out" } });

        await expect(itemInstanceToggle({ serialNumber: "SN-98765-XYZ" })).rejects.toThrow("Instance is rented out");
    });
});

/** The item and analytics endpoints share one shape: unwrap on success, throw with the server message otherwise. */
interface ThrowingEndpoint {
    name: string;
    apiFn: unknown;
    run: () => Promise<unknown>;
    successStatus: number;
    defaultMessage: string;
    /** Set when the service raises its own message instead of passing the server's through. */
    refusedMessage?: string;
}

const throwingEndpoints: ThrowingEndpoint[] = [
    {
        name: "itemInstanceDelete",
        apiFn: api.deleteItemInstance,
        run: () => itemInstanceDelete({ serialNumber: "SN-98765-XYZ" }),
        successStatus: 200,
        defaultMessage: "Instance delete failed.",
    },
    {
        name: "updateItemInstanceSerialNumber",
        apiFn: api.updateItemInstance,
        run: () => updateItemInstanceSerialNumber({ currentSerialNumber: "SN-1", newSerialNumber: "SN-2" }),
        successStatus: 200,
        defaultMessage: "Instance update failed.",
    },
    {
        name: "createNewInstance",
        apiFn: api.createItemInstance,
        run: () => createNewInstance({ name: "Sony PlayStation 5", serialNumber: "SN-98765-XYZ" }),
        successStatus: 201,
        defaultMessage: "Creation of instance failed.",
    },
    {
        name: "deleteEntireItem",
        apiFn: api.deleteItem,
        run: () => deleteEntireItem({ name: "Sony PlayStation 5" }),
        successStatus: 200,
        defaultMessage: "Delete failed.",
    },
    {
        name: "updateEntireItem",
        apiFn: api.updateItem,
        run: () => updateEntireItem({ ...itemDto, description: "Updated" }),
        successStatus: 200,
        defaultMessage: "Update failed.",
    },
    {
        name: "getEntireItemAnalytics",
        apiFn: api.getItemAnalytics,
        run: () =>
            getEntireItemAnalytics({
                itemName: "Sony PlayStation 5",
                startDate: "2026-04-01",
                endDate: "2026-04-30",
            }),
        successStatus: 200,
        defaultMessage: "Analytics data fetch failed.",
        // The analytics endpoints report their own message and ignore the server's.
        refusedMessage: "Analytics data fetch failed.",
    },
    {
        name: "getInstancesKPI",
        apiFn: api.getItemInstancesKpi,
        run: () =>
            getInstancesKPI({
                itemName: "Sony PlayStation 5",
                startDate: "2026-04-01",
                endDate: "2026-04-30",
            }),
        successStatus: 200,
        defaultMessage: "KPI data fetch failed.",
        refusedMessage: "KPI data fetch failed.",
    },
    {
        name: "updateContacts",
        apiFn: api.updateSupportContacts,
        run: () =>
            updateContacts({
                whatsappPhone: "+6281234567890",
                telegramChannel: "equiply",
                telegramSupport: "equiply_support",
                instagramUsername: "equiply",
            }),
        successStatus: 200,
        defaultMessage: "Contacts update failed.",
    },
];

describe.each(throwingEndpoints)("$name", ({ apiFn, run, successStatus, defaultMessage, refusedMessage }) => {
    it("returns the payload on success", async () => {
        respond(apiFn, { status: successStatus, data: { ok: true } });

        await expect(run()).resolves.toEqual({ ok: true });
    });

    it("raises when the API refuses", async () => {
        respond(apiFn, { status: 400, error: { message: "Refused by the server" } });

        await expect(run()).rejects.toThrow(refusedMessage ?? "Refused by the server");
    });

    it("raises a default message when the API gives no reason", async () => {
        respond(apiFn, { status: 500 });

        await expect(run()).rejects.toThrow(defaultMessage);
    });

    it("raises the transport error when the request never completes", async () => {
        stub(apiFn).mockRejectedValue(new Error("Network down"));

        await expect(run()).rejects.toThrow("Network down");
    });
});

describe("getOrderInfo", () => {
    it("returns the order on 200", async () => {
        respond(api.getOrderInfo, { status: 200, data: { orderNumber: "ORD-260408-52BAE" } });

        const result = await getOrderInfo({ orderNumber: "ORD-260408-52BAE" });

        expect(result.httpStatus).toBe(200);
        expect(result.data).toEqual({ orderNumber: "ORD-260408-52BAE" });
    });

    it("sends the order number as a path parameter", async () => {
        respond(api.getOrderInfo, { status: 200, data: {} });

        await getOrderInfo({ orderNumber: "ORD-260408-52BAE" });

        expect(api.getOrderInfo).toHaveBeenCalledWith(
            expect.objectContaining({ path: { orderNumber: "ORD-260408-52BAE" } }),
        );
    });

    it("reports no order when a 200 carries no payload", async () => {
        respond(api.getOrderInfo, { status: 200, data: undefined });

        await expect(getOrderInfo({ orderNumber: "ORD-260408-52BAE" })).resolves.toMatchObject({ data: null });
    });

    it("returns the server message when the order is missing", async () => {
        respond(api.getOrderInfo, { status: 404, error: { message: "Order not found" } });

        await expect(getOrderInfo({ orderNumber: "ORD-260408-52BAE" })).resolves.toEqual({
            httpStatus: 404,
            message: "Order not found",
            data: null,
        });
    });

    it("falls back to a default message when the API reports no reason", async () => {
        respond(api.getOrderInfo, { status: 400 });

        await expect(getOrderInfo({ orderNumber: "ORD-260408-52BAE" })).resolves.toMatchObject({
            message: "Failed to retrieve order info.",
        });
    });

    it("maps a transport failure to a 500 result instead of throwing", async () => {
        stub(api.getOrderInfo).mockRejectedValue(new Error("Network down"));

        await expect(getOrderInfo({ orderNumber: "ORD-260408-52BAE" })).resolves.toMatchObject({ httpStatus: 500 });
    });
});

describe("getClientInfo", () => {
    it("looks the client up by id on the admin endpoint", async () => {
        respond(api.getClientAccountInfo, { status: 200, data: { clientId: "550e8400" } });

        await getClientInfo({ clientId: "550e8400" });

        expect(api.getClientAccountInfo).toHaveBeenCalledWith(
            expect.objectContaining({ path: { clientId: "550e8400" } }),
        );
    });

    it("returns the client on 200", async () => {
        respond(api.getClientAccountInfo, { status: 200, data: { clientId: "550e8400" } });

        await expect(getClientInfo({ clientId: "550e8400" })).resolves.toMatchObject({
            httpStatus: 200,
            data: { clientId: "550e8400" },
        });
    });

    it("returns the server message when the client is unknown", async () => {
        respond(api.getClientAccountInfo, { status: 404, error: { message: "Client not found" } });

        await expect(getClientInfo({ clientId: "550e8400" })).resolves.toEqual({
            httpStatus: 404,
            message: "Client not found",
            data: null,
        });
    });

    it("falls back to a default message when the API reports no reason", async () => {
        respond(api.getClientAccountInfo, { status: 400 });

        await expect(getClientInfo({ clientId: "550e8400" })).resolves.toMatchObject({
            message: "Failed to retrieve client info.",
        });
    });

    it("maps a transport failure to a 500 result instead of throwing", async () => {
        stub(api.getClientAccountInfo).mockRejectedValue(new Error("Network down"));

        await expect(getClientInfo({ clientId: "550e8400" })).resolves.toEqual({
            httpStatus: 500,
            message: "An unexpected error occurred.",
            data: null,
        });
    });
});

describe("updateFilesItem", () => {
    const filesDto: api.ItemFilesUpdateRequestDto = {
        itemName: "Sony PlayStation 5",
        slots: [{ fileName: "kept-file.png" }, { newFileIndex: 0 }],
    };

    it("sends the slots dto as a JSON part and the new files as binary parts", async () => {
        const files = [pngFile("front.png")];
        respond(api.updateItemFiles, { status: 200, data: null });

        await updateFilesItem({ dto: filesDto, files });

        const body = stub(api.updateItemFiles).mock.calls[0][0].body;
        expect(body.dto.type).toBe("application/json");
        await expect(body.dto.text()).resolves.toBe(JSON.stringify(filesDto));
        expect(body.files.map((file: File) => file.name)).toEqual(["front.png"]);
    });

    it("raises the server message when the update is rejected", async () => {
        respond(api.updateItemFiles, { status: 400, error: { message: "Unsupported file type" } });

        await expect(updateFilesItem({ dto: filesDto, files: [] })).rejects.toThrow("Unsupported file type");
    });
});
