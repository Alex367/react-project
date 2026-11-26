import { clientWithCredentials } from "@/api/shared/clientManager";
import * as api from "@/api/shared/schema";
import { ApiError, parseRetryAfterSeconds } from "@/util/ApiError";
import { fail, toErrorMessage } from "@/util/CommonUtils";

// `page` is 1-based here and converted to the API's 0-based value below.
interface ItemListQuery {
    category?: api.ItemCategoryEnum | "";
    page?: number | null;
    size?: number;
    priceSort?: api.SortDirectionEnum;
}

/** The two response shapes the generated client resolves to (success | error), reduced to what the helpers read. */
interface ApiCallResult {
    status?: number;
    data?: unknown;
    error?: unknown;
    request?: { getResponseHeader?: (name: string) => string | null };
}

/** The success payload type carried by a resolved API call. */
type OkPayload<R> = R extends { error: undefined; data: infer D } ? D : never;

/** Pulls a `message` string off an error body of unknown shape. */
function serverMessage(response: ApiCallResult): string | undefined {
    const body = response.error;
    if (body && typeof body === "object" && "message" in body) {
        const message = (body as { message?: unknown }).message;
        return typeof message === "string" ? message : undefined;
    }
    return undefined;
}

/** Awaits an API call, turning a transport-level failure into a thrown Error tagged with `context`. */
async function sendRequest<T>(context: string, call: () => Promise<T>): Promise<T> {
    try {
        return await call();
    } catch (error) {
        fail(context, toErrorMessage(error));
    }
}

interface ExpectOptions {
    okStatus: number;
    context: string;
    successMessage: string;
    failMessage: string;
    /** Log the failure at `warn` level before raising (the read endpoints do; search/logout don't). */
    logFailure?: boolean;
}

/** Returns the payload on the expected status, otherwise logs and throws a plain Error. */
function expectOk<R extends ApiCallResult>(response: R, options: ExpectOptions): OkPayload<R> {
    if (response.status === options.okStatus) {
        console.info(options.successMessage);
        return response.data as OkPayload<R>;
    }

    const message = serverMessage(response) || options.failMessage;
    if (options.logFailure) {
        console.warn(`${options.failMessage}: ${message}`);
    }
    fail(options.context, message);
}

interface ExpectOrThrowOptions {
    okStatus: number;
    successMessage: string;
    failMessage: string;
}

/**
 * Returns the payload on the expected status, otherwise throws an `ApiError`
 * carrying the status — and, for a 429, the parsed `Retry-After` delay.
 */
function expectOkOrThrow<R extends ApiCallResult>(response: R, options: ExpectOrThrowOptions): OkPayload<R> {
    if (response.status === options.okStatus) {
        console.info(options.successMessage);
        return response.data as OkPayload<R>;
    }

    const message = serverMessage(response) || options.failMessage;

    if (response.status === 429) {
        const retryAfterSeconds = parseRetryAfterSeconds(response.request?.getResponseHeader?.("retry-after"));
        throw new ApiError(message, response.status, retryAfterSeconds);
    }

    throw new ApiError(message, response.status);
}

/** Shared query shaping for the item-list endpoints: drops an empty category, converts to a 0-based page. */
function itemListQuery({ category, page, size, priceSort }: ItemListQuery) {
    return {
        category: category === "" ? undefined : category,
        page: page !== undefined && page !== null ? page - 1 : undefined,
        size,
        priceSort,
    };
}

export async function getAllItems({ category, page, size = 100, priceSort }: ItemListQuery = {}) {
    const response = await sendRequest("Error retrieving items:", () =>
        api.getAllItems({
            client: clientWithCredentials,
            query: itemListQuery({ category, page, size, priceSort }),
        }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error retrieving items:",
        successMessage: "Items list retrieved successfully.",
        failMessage: "Failed to retrieve items",
        logFailure: true,
    });
}

export async function getAvailableItems({
    startDate,
    endDate,
    category,
    page,
    size = 100,
    priceSort,
}: ItemListQuery & { startDate: api.Timestamp; endDate: api.Timestamp }) {
    const response = await sendRequest("Error retrieving items:", () =>
        api.getAvailableItems({
            client: clientWithCredentials,
            query: { startDate, endDate, ...itemListQuery({ category, page, size, priceSort }) },
        }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error retrieving items:",
        successMessage: "Items list retrieved successfully.",
        failMessage: "Failed to retrieve items",
        logFailure: true,
    });
}

export async function getAllCategoriesQuantity({
    startDate = undefined,
    endDate = undefined,
}: NonNullable<api.GetCategoryCountsData["query"]> = {}) {
    const response = await sendRequest("Error retrieving categories quantity list:", () =>
        api.getCategoryCounts({
            client: clientWithCredentials,
            query: { startDate, endDate },
        }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error retrieving categories quantity list:",
        successMessage: "Categories quantity list retrieved successfully.",
        failMessage: "Failed to retrieve categories quantity list",
        logFailure: true,
    });
}

export async function searchAllItems({ query = "" }) {
    const response = await sendRequest("Error searching items:", () =>
        api.searchItems({
            client: clientWithCredentials,
            query: { query },
        }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error searching items:",
        successMessage: "Search items completed.",
        failMessage: "Search items failed.",
    });
}

export async function authenticateClient({ email, password }: api.ClientAuthenticationRequestDto) {
    const response = await sendRequest("Error client login:", () =>
        api.authenticateClient({
            client: clientWithCredentials,
            body: { email, password },
        }),
    );

    return expectOkOrThrow(response, {
        okStatus: 200,
        successMessage: "Client login completed.",
        failMessage: "Client login failed.",
    });
}

export async function authenticateEmployee({ email, password }: api.EmployeeAuthenticationRequestDto) {
    const response = await sendRequest("Error admin login:", () =>
        api.authenticateEmployee({
            client: clientWithCredentials,
            body: { email, password },
        }),
    );

    return expectOkOrThrow(response, {
        okStatus: 200,
        successMessage: "Admin login completed.",
        failMessage: "Admin login failed.",
    });
}

export async function logoutUser() {
    const response = await sendRequest("Error logout:", () =>
        clientWithCredentials.post({ url: "/api/v1/auth/logout" }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error logout:",
        successMessage: "Logout completed.",
        failMessage: "Logout failed.",
    });
}

export async function createClientAccount({
    firstName,
    lastName,
    phoneNumber,
    email,
    password,
}: api.ClientRegisterRequestDto) {
    const response = await sendRequest("Error while creating client account:", () =>
        api.registerClient({
            client: clientWithCredentials,
            body: { firstName, lastName, phoneNumber, email, password },
        }),
    );

    return expectOkOrThrow(response, {
        okStatus: 201,
        successMessage: "Client account is created.",
        failMessage: "Client account creation failed.",
    });
}

export async function createEmployeeAccount({
    firstName,
    lastName,
    phoneNumber,
    email,
    password,
    role,
}: api.EmployeeRegisterRequestDto) {
    const response = await sendRequest("Error while creating employee account:", () =>
        api.registerEmployee({
            client: clientWithCredentials,
            body: { firstName, lastName, phoneNumber, email, password, role },
        }),
    );

    return expectOkOrThrow(response, {
        okStatus: 201,
        successMessage: "Employee account is created.",
        failMessage: "Employee account creation failed.",
    });
}

export async function getItemInfo({ itemName }: { itemName: string }) {
    const response = await sendRequest("Error retrieving item info:", () =>
        api.getItemInfo({
            client: clientWithCredentials,
            query: { itemName },
        }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error retrieving item info:",
        successMessage: "Item info retrieved successfully.",
        failMessage: "Failed to retrieve item info",
        logFailure: true,
    });
}

export async function getItemInfoAvailable({
    itemName,
    startDate,
    endDate,
}: {
    itemName: string;
    startDate: string;
    endDate: string;
}) {
    const response = await sendRequest("Error retrieving available item info:", () =>
        api.getItemAvailableInfo({
            client: clientWithCredentials,
            query: { itemName, startDate, endDate },
        }),
    );

    return expectOk(response, {
        okStatus: 200,
        context: "Error retrieving available item info:",
        successMessage: "Available item info retrieved successfully.",
        failMessage: "Failed to retrieve available item info",
        logFailure: true,
    });
}

export async function getSupportInfo() {
    const response = await sendRequest("Error retrieving support info:", () =>
        api.getSupportContacts({
            client: clientWithCredentials,
        }),
    );

    if (response.status === 204) {
        console.info("Support contacts are not configured yet.");
        return undefined;
    }

    return expectOk(response, {
        okStatus: 200,
        context: "Error retrieving support info:",
        successMessage: "Support info retrieved successfully.",
        failMessage: "Failed to retrieve support info",
        logFailure: true,
    });
}

export async function chatSupport({ message, conversationId }: { message: string; conversationId?: string }) {
    const response = await sendRequest("Error while sending a message:", () =>
        api.chatWithSupport({
            client: clientWithCredentials,
            body: { message, conversationId },
        }),
    );

    return expectOkOrThrow(response, {
        okStatus: 200,
        successMessage: "Message is sent.",
        failMessage: "Message sending failed.",
    });
}
