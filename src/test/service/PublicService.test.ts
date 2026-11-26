import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/shared/schema";
import { clientWithCredentials } from "@/api/shared/clientManager";
import { type ApiStub, stub } from "@/test/config/apiStub";
import {
    authenticateClient,
    authenticateEmployee,
    chatSupport,
    createClientAccount,
    createEmployeeAccount,
    getAllCategoriesQuantity,
    getAllItems,
    getAvailableItems,
    getItemInfo,
    getItemInfoAvailable,
    getSupportInfo,
    logoutUser,
    searchAllItems,
} from "@/service/PublicService";

vi.mock("@/api/shared/schema", () => ({
    getAllItems: vi.fn(),
    getAvailableItems: vi.fn(),
    getCategoryCounts: vi.fn(),
    searchItems: vi.fn(),
    authenticateClient: vi.fn(),
    authenticateEmployee: vi.fn(),
    registerClient: vi.fn(),
    registerEmployee: vi.fn(),
    getItemInfo: vi.fn(),
    getItemAvailableInfo: vi.fn(),
    getSupportContacts: vi.fn(),
    chatWithSupport: vi.fn(),
}));

// logoutUser posts through the client directly instead of a generated wrapper.
vi.mock("@/api/shared/clientManager", () => ({
    clientWithCredentials: { post: vi.fn() },
}));

const itemsPage: api.ItemsResponseDto = { totalPages: 3, totalElements: 25, items: [] };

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

describe("getAllItems", () => {
    it("sends the API the zero-based page for a one-based caller page", async () => {
        respond(api.getAllItems, { status: 200, data: itemsPage });

        await getAllItems({ page: 1 });

        expect(api.getAllItems).toHaveBeenCalledWith(
            expect.objectContaining({ query: expect.objectContaining({ page: 0 }) }),
        );
    });

    it("omits the page when the caller does not paginate", async () => {
        respond(api.getAllItems, { status: 200, data: itemsPage });

        await getAllItems({});

        expect(api.getAllItems).toHaveBeenCalledWith(
            expect.objectContaining({ query: expect.objectContaining({ page: undefined }) }),
        );
    });

    it("omits the page for a null page rather than sending -1", async () => {
        respond(api.getAllItems, { status: 200, data: itemsPage });

        await getAllItems({ page: null });

        expect(api.getAllItems).toHaveBeenCalledWith(
            expect.objectContaining({ query: expect.objectContaining({ page: undefined }) }),
        );
    });

    it("drops an empty category so no category filter reaches the API", async () => {
        respond(api.getAllItems, { status: 200, data: itemsPage });

        await getAllItems({ category: "" });

        expect(api.getAllItems).toHaveBeenCalledWith(
            expect.objectContaining({ query: expect.objectContaining({ category: undefined }) }),
        );
    });

    it("forwards a selected category, size and sort direction unchanged", async () => {
        respond(api.getAllItems, { status: 200, data: itemsPage });

        await getAllItems({ category: "KITCHEN", size: 20, priceSort: "DESC" });

        expect(api.getAllItems).toHaveBeenCalledWith(
            expect.objectContaining({
                query: expect.objectContaining({ category: "KITCHEN", size: 20, priceSort: "DESC" }),
            }),
        );
    });

    it("returns the page payload on 200", async () => {
        respond(api.getAllItems, { status: 200, data: itemsPage });

        await expect(getAllItems()).resolves.toEqual(itemsPage);
    });

    it("raises the server message when the API rejects the request", async () => {
        respond(api.getAllItems, { status: 400, error: { message: "Invalid category" } });

        await expect(getAllItems()).rejects.toThrow("Invalid category");
    });

    it("raises a default message when the API reports no reason", async () => {
        respond(api.getAllItems, { status: 400 });

        await expect(getAllItems()).rejects.toThrow("Failed to retrieve items");
    });

    it("raises the transport error message when the request never completes", async () => {
        stub(api.getAllItems).mockRejectedValue(new Error("Network down"));

        await expect(getAllItems()).rejects.toThrow("Network down");
    });
});

describe("getAvailableItems", () => {
    it("forwards the required date range and converts the page", async () => {
        respond(api.getAvailableItems, { status: 200, data: itemsPage });

        await getAvailableItems({
            startDate: "2026-04-10T00:00:00.000Z",
            endDate: "2026-04-17T00:00:00.000Z",
            page: 2,
        });

        expect(api.getAvailableItems).toHaveBeenCalledWith(
            expect.objectContaining({
                query: expect.objectContaining({
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                    page: 1,
                }),
            }),
        );
    });

    it("raises the server message when the range is rejected", async () => {
        respond(api.getAvailableItems, { status: 400, error: { message: "endDate before startDate" } });

        await expect(
            getAvailableItems({ startDate: "2026-04-17T00:00:00.000Z", endDate: "2026-04-10T00:00:00.000Z" }),
        ).rejects.toThrow("endDate before startDate");
    });
});

describe("getAllCategoriesQuantity", () => {
    it("returns the counts array on 200", async () => {
        const counts: api.CategoryCountResponseDto[] = [{ category: "FITNESS", count: 4 }];
        respond(api.getCategoryCounts, { status: 200, data: counts });

        await expect(getAllCategoriesQuantity()).resolves.toEqual(counts);
    });

    it("sends no dates when called without a range", async () => {
        respond(api.getCategoryCounts, { status: 200, data: [] });

        await getAllCategoriesQuantity();

        expect(api.getCategoryCounts).toHaveBeenCalledWith(
            expect.objectContaining({ query: { startDate: undefined, endDate: undefined } }),
        );
    });

    it("forwards the optional availability range when given", async () => {
        respond(api.getCategoryCounts, { status: 200, data: [] });

        await getAllCategoriesQuantity({
            startDate: "2026-04-10T00:00:00.000Z",
            endDate: "2026-04-17T00:00:00.000Z",
        });

        expect(api.getCategoryCounts).toHaveBeenCalledWith(
            expect.objectContaining({
                query: { startDate: "2026-04-10T00:00:00.000Z", endDate: "2026-04-17T00:00:00.000Z" },
            }),
        );
    });
});

describe("searchAllItems", () => {
    it("forwards the search query and returns the matches", async () => {
        const matches: api.ItemSearchResponseDto[] = [{ name: "Sony PlayStation 5" }];
        respond(api.searchItems, { status: 200, data: matches });

        await expect(searchAllItems({ query: "play" })).resolves.toEqual(matches);
        expect(api.searchItems).toHaveBeenCalledWith(expect.objectContaining({ query: { query: "play" } }));
    });

    it("searches with an empty query when none is supplied", async () => {
        respond(api.searchItems, { status: 200, data: [] });

        await searchAllItems({});

        expect(api.searchItems).toHaveBeenCalledWith(expect.objectContaining({ query: { query: "" } }));
    });

    it("raises when the search fails", async () => {
        respond(api.searchItems, { status: 500 });

        await expect(searchAllItems({ query: "play" })).rejects.toThrow("Search items failed.");
    });
});

describe("authentication", () => {
    it("returns the client session payload on 200", async () => {
        respond(api.authenticateClient, { status: 200, data: { role: "CLIENT" } });

        await expect(authenticateClient({ email: "client@example.com", password: "Str0ngP@ss" })).resolves.toEqual({
            role: "CLIENT",
        });
    });

    it("sends the credentials as the request body", async () => {
        respond(api.authenticateClient, { status: 200, data: {} });

        await authenticateClient({ email: "client@example.com", password: "Str0ngP@ss" });

        expect(api.authenticateClient).toHaveBeenCalledWith(
            expect.objectContaining({ body: { email: "client@example.com", password: "Str0ngP@ss" } }),
        );
    });

    it("raises the server message when client credentials are rejected", async () => {
        respond(api.authenticateClient, { status: 401, error: { message: "Bad credentials" } });

        await expect(authenticateClient({ email: "client@example.com", password: "wrong" })).rejects.toThrow(
            "Bad credentials",
        );
    });

    it("raises the server message when employee credentials are rejected", async () => {
        respond(api.authenticateEmployee, { status: 403, error: { message: "Account not activated" } });

        await expect(authenticateEmployee({ email: "admin@example.com", password: "wrong" })).rejects.toThrow(
            "Account not activated",
        );
    });
});

describe("logoutUser", () => {
    it("posts to the logout endpoint and returns the payload on 200", async () => {
        stub(clientWithCredentials.post).mockResolvedValue({ status: 200, data: null });

        await expect(logoutUser()).resolves.toBeNull();
        expect(clientWithCredentials.post).toHaveBeenCalledWith({ url: "/api/v1/auth/logout" });
    });

    it("raises when the API refuses the logout", async () => {
        stub(clientWithCredentials.post).mockResolvedValue({ status: 401 });

        await expect(logoutUser()).rejects.toThrow("Logout failed.");
    });

    it("raises the transport error when the request never completes", async () => {
        stub(clientWithCredentials.post).mockRejectedValue(new Error("Network down"));

        await expect(logoutUser()).rejects.toThrow("Network down");
    });
});

describe("registration", () => {
    const registration = {
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "+6281234567890",
        email: "client@example.com",
        password: "Str0ngP@ssw0rd!",
    };

    it("treats 201 as a created client account", async () => {
        respond(api.registerClient, { status: 201, data: { clientId: "id" } });

        await expect(createClientAccount(registration)).resolves.toEqual({ clientId: "id" });
    });

    it("does not treat a 200 as a created client account", async () => {
        // The spec documents 201 for registration; anything else is out of contract.
        respond(api.registerClient, { status: 200, data: { clientId: "id" } });

        await expect(createClientAccount(registration)).rejects.toThrow("Client account creation failed.");
    });

    it("raises the server message when the e-mail is taken", async () => {
        respond(api.registerClient, { status: 409, error: { message: "Email already registered" } });

        await expect(createClientAccount(registration)).rejects.toThrow("Email already registered");
    });

    it("sends the employee role along with the registration body", async () => {
        respond(api.registerEmployee, { status: 201, data: {} });

        await createEmployeeAccount({ ...registration, role: "COURIER" });

        expect(api.registerEmployee).toHaveBeenCalledWith(
            expect.objectContaining({ body: expect.objectContaining({ role: "COURIER" }) }),
        );
    });
});

describe("item info", () => {
    it("forwards the item name as a query parameter", async () => {
        respond(api.getItemInfo, { status: 200, data: { name: "Sony PlayStation 5" } });

        await getItemInfo({ itemName: "Sony PlayStation 5" });

        expect(api.getItemInfo).toHaveBeenCalledWith(
            expect.objectContaining({ query: { itemName: "Sony PlayStation 5" } }),
        );
    });

    it("raises the server message when the item is unknown", async () => {
        respond(api.getItemInfo, { status: 404, error: { message: "Item not found" } });

        await expect(getItemInfo({ itemName: "ghost" })).rejects.toThrow("Item not found");
    });

    it("forwards the availability window together with the item name", async () => {
        respond(api.getItemAvailableInfo, { status: 200, data: { name: "Sony PlayStation 5" } });

        await getItemInfoAvailable({
            itemName: "Sony PlayStation 5",
            startDate: "2026-04-10T00:00:00.000Z",
            endDate: "2026-04-17T00:00:00.000Z",
        });

        expect(api.getItemAvailableInfo).toHaveBeenCalledWith(
            expect.objectContaining({
                query: {
                    itemName: "Sony PlayStation 5",
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                },
            }),
        );
    });
});

describe("support", () => {
    it("returns the contacts payload on 200", async () => {
        const contacts: api.SupportContactsResponseDto = {
            whatsapp: { phone: "+6281234567890", url: "https://wa.me/6281234567890" },
        };
        respond(api.getSupportContacts, { status: 200, data: contacts });

        await expect(getSupportInfo()).resolves.toEqual(contacts);
    });

    it("returns no contacts instead of raising when the API answers 204", async () => {
        respond(api.getSupportContacts, { status: 204, data: undefined });

        await expect(getSupportInfo()).resolves.toBeUndefined();
    });

    it("raises the server message when contacts cannot be read", async () => {
        respond(api.getSupportContacts, { status: 500, error: { message: "Contacts unavailable" } });

        await expect(getSupportInfo()).rejects.toThrow("Contacts unavailable");
    });

    it("sends the chat message as the request body", async () => {
        respond(api.chatWithSupport, { status: 200, data: { text: "Hi" } });

        await chatSupport({ message: "When do you deliver?" });

        expect(api.chatWithSupport).toHaveBeenCalledWith(
            expect.objectContaining({ body: { message: "When do you deliver?" } }),
        );
    });

    it("raises the server message when the assistant is unavailable", async () => {
        respond(api.chatWithSupport, { status: 503, error: { message: "Assistant offline" } });

        await expect(chatSupport({ message: "Hi" })).rejects.toThrow("Assistant offline");
    });
});

describe("default failure messages", () => {
    const registration = {
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "+6281234567890",
        email: "client@example.com",
        password: "Str0ngP@ssw0rd!",
    };

    const calls: [string, unknown, () => Promise<unknown>, string][] = [
        [
            "getAvailableItems",
            api.getAvailableItems,
            () => getAvailableItems({ startDate: "2026-04-10T00:00:00.000Z", endDate: "2026-04-17T00:00:00.000Z" }),
            "Failed to retrieve items",
        ],
        [
            "getAllCategoriesQuantity",
            api.getCategoryCounts,
            () => getAllCategoriesQuantity(),
            "Failed to retrieve categories quantity list",
        ],
        [
            "authenticateClient",
            api.authenticateClient,
            () => authenticateClient({ email: "client@example.com", password: "wrong" }),
            "Client login failed.",
        ],
        [
            "authenticateEmployee",
            api.authenticateEmployee,
            () => authenticateEmployee({ email: "admin@example.com", password: "wrong" }),
            "Admin login failed.",
        ],
        [
            "createEmployeeAccount",
            api.registerEmployee,
            () => createEmployeeAccount({ ...registration, role: "COURIER" }),
            "Employee account creation failed.",
        ],
        [
            "getItemInfoAvailable",
            api.getItemAvailableInfo,
            () =>
                getItemInfoAvailable({
                    itemName: "Sony PlayStation 5",
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                }),
            "Failed to retrieve available item info",
        ],
        ["chatSupport", api.chatWithSupport, () => chatSupport({ message: "Hi" }), "Message sending failed."],
    ];

    it.each(calls)("%s raises its own default when the API reports no reason", async (_name, apiFn, run, message) => {
        respond(apiFn, { status: 400 });

        await expect(run()).rejects.toThrow(message);
    });
});

describe("transport failures", () => {
    const calls: [string, unknown, () => Promise<unknown>][] = [
        [
            "getAvailableItems",
            api.getAvailableItems,
            () => getAvailableItems({ startDate: "2026-04-10T00:00:00.000Z", endDate: "2026-04-17T00:00:00.000Z" }),
        ],
        ["getAllCategoriesQuantity", api.getCategoryCounts, () => getAllCategoriesQuantity()],
        ["searchAllItems", api.searchItems, () => searchAllItems({ query: "play" })],
        [
            "authenticateClient",
            api.authenticateClient,
            () => authenticateClient({ email: "client@example.com", password: "Str0ngP@ss" }),
        ],
        [
            "authenticateEmployee",
            api.authenticateEmployee,
            () => authenticateEmployee({ email: "admin@example.com", password: "Str0ngP@ss" }),
        ],
        [
            "createClientAccount",
            api.registerClient,
            () =>
                createClientAccount({
                    firstName: "John",
                    lastName: "Doe",
                    phoneNumber: "+6281234567890",
                    email: "client@example.com",
                    password: "Str0ngP@ssw0rd!",
                }),
        ],
        [
            "createEmployeeAccount",
            api.registerEmployee,
            () =>
                createEmployeeAccount({
                    firstName: "John",
                    lastName: "Doe",
                    phoneNumber: "+6281234567890",
                    email: "admin@example.com",
                    password: "Str0ngP@ssw0rd!",
                    role: "COURIER",
                }),
        ],
        ["getItemInfo", api.getItemInfo, () => getItemInfo({ itemName: "Sony PlayStation 5" })],
        [
            "getItemInfoAvailable",
            api.getItemAvailableInfo,
            () =>
                getItemInfoAvailable({
                    itemName: "Sony PlayStation 5",
                    startDate: "2026-04-10T00:00:00.000Z",
                    endDate: "2026-04-17T00:00:00.000Z",
                }),
        ],
        ["getSupportInfo", api.getSupportContacts, () => getSupportInfo()],
        ["chatSupport", api.chatWithSupport, () => chatSupport({ message: "Hi" })],
    ];

    it.each(calls)("%s reports the transport error rather than swallowing it", async (_name, apiFn, run) => {
        stub(apiFn).mockRejectedValue(new Error("Network down"));

        await expect(run()).rejects.toThrow("Network down");
    });
});
