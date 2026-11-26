import { clientWithCredentials } from "@/api/shared/clientManager";
import * as api from "@/api/shared/schema";
import { SelectedOrder } from "@/components/adminOrders/orderBoardTypes";
import { ApiError } from "@/util/ApiError";
import CommonUtils, { fail, toErrorMessage } from "@/util/CommonUtils";

const logger = console;

export interface ServiceResult<T> {
    httpStatus: number | string;
    message: string;
    data: T;
}

/**
 * The shape every admin call answers in: the payload on the expected status, the
 * server's own message on anything else, and a 500-ish result rather than a throw
 * when the request never completes. Only the request, the wording and the success
 * status differ between endpoints, so those are the arguments.
 */
export async function callAdminApi<T>(
    request: () => Promise<{ status?: number; data?: T; error?: { message?: string } }>,
    {
        okStatus = 200,
        successMessage,
        failureMessage,
    }: { okStatus?: number; successMessage: string; failureMessage: string },
): Promise<ServiceResult<T | null>> {
    try {
        const response = await request();

        if (response.status === okStatus) {
            logger.info(successMessage);
            return { httpStatus: okStatus, message: successMessage, data: response.data ?? null };
        }

        logger.warn(`${failureMessage} (${response.status})`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || failureMessage,
            data: null,
        };
    } catch (error) {
        logger.error(`${failureMessage}:`, error);
        return CommonUtils.handleError(error, failureMessage);
    }
}

export async function itemInstanceToggle({ serialNumber }: { serialNumber: string }) {
    let response;
    try {
        response = await api.toggleItemInstance({
            client: clientWithCredentials,
            body: {
                serialNumber,
            },
        });
    } catch (error) {
        fail("Error toggling:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Toggle completed.");
        return response.data;
    }
    fail("Error toggling:", response.error?.message || "Toggle failed.");
}

export async function itemInstanceDelete({ serialNumber }: { serialNumber: string }) {
    let response;
    try {
        response = await api.deleteItemInstance({
            client: clientWithCredentials,
            body: {
                serialNumber,
            },
        });
    } catch (error) {
        fail("Error while deleting instance:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Instance deleted successfully.");
        return response.data;
    }
    fail("Error while deleting instance:", response.error?.message || "Instance delete failed.");
}

export async function updateItemInstanceSerialNumber({
    currentSerialNumber,
    newSerialNumber,
}: {
    currentSerialNumber: string;
    newSerialNumber: string;
}) {
    let response;
    try {
        response = await api.updateItemInstance({
            client: clientWithCredentials,
            body: {
                currentSerialNumber,
                newSerialNumber,
            },
        });
    } catch (error) {
        fail("Error while updating instance:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Instance updated successfully.");
        return response.data;
    }
    fail("Error while updating instance:", response.error?.message || "Instance update failed.");
}

export async function createNewInstance({ name, serialNumber }: { name: string; serialNumber: string }) {
    let response;
    try {
        response = await api.createItemInstance({
            client: clientWithCredentials,
            body: {
                name,
                serialNumber,
            },
        });
    } catch (error) {
        fail("Error while creating an instance:", toErrorMessage(error));
    }

    if (response.status === 201) {
        console.info("Instance created successfully.");
        return response.data;
    }
    fail("Error while creating an instance:", response.error?.message || "Creation of instance failed.");
}

export async function deleteEntireItem({ name }: { name: string }) {
    let response;
    try {
        response = await api.deleteItem({
            client: clientWithCredentials,
            body: {
                name,
            },
        });
    } catch (error) {
        fail("Error while deleting an item:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Item deleted successfully.");
        return response.data;
    }
    fail("Error while deleting an item:", response.error?.message || "Delete failed.");
}

export async function updateEntireItem({
    name,
    description,
    category,
    deliveryTariff,
    pricings,
}: api.ItemUpdateRequestDto) {
    let response;
    try {
        response = await api.updateItem({
            client: clientWithCredentials,
            body: {
                name,
                description,
                category,
                deliveryTariff,
                pricings,
            },
        });
    } catch (error) {
        fail("Error while updating an item:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Item updated successfully.");
        return response.data;
    }
    fail("Error while updating an item:", response.error?.message || "Update failed.");
}

export async function updateFilesItem({ dto, files }: { dto: api.ItemFilesUpdateRequestDto; files: File[] }) {
    let response;
    try {
        response = await api.updateItemFiles({
            client: clientWithCredentials,
            body: {
                dto: new Blob([JSON.stringify(dto)], { type: "application/json" }) as never,
                files,
            },
        });
    } catch (error) {
        fail("Error while updating files:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Files updated successfully.");
        return response.data;
    }
    fail("Error while updating files:", response.error?.message || "Update failed.");
}

export async function getEntireItemAnalytics({
    itemName,
    startDate,
    endDate,
}: {
    itemName: string;
    startDate: string;
    endDate: string;
}) {
    let response;
    try {
        response = await api.getItemAnalytics({
            client: clientWithCredentials,
            path: {
                itemName,
            },
            query: {
                startDate,
                endDate,
            },
        });
    } catch (error) {
        fail("Error while fetching analytics data:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Analytics data received.");
        return response.data;
    }
    fail("Error while fetching analytics data:", "Analytics data fetch failed.");
}

export async function getInstancesKPI({
    itemName,
    startDate,
    endDate,
}: {
    itemName: string;
    startDate: string;
    endDate: string;
}) {
    let response;
    try {
        response = await api.getItemInstancesKpi({
            client: clientWithCredentials,
            path: {
                itemName,
            },
            query: {
                startDate,
                endDate,
            },
        });
    } catch (error) {
        fail("Error while fetching KPI data:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("KPI data received.");
        return response.data;
    }
    fail("Error while fetching KPI data:", "KPI data fetch failed.");
}

export async function updateContacts({
    whatsappPhone,
    telegramChannel,
    telegramSupport,
    instagramUsername,
}: {
    whatsappPhone: string;
    telegramChannel: string;
    telegramSupport: string;
    instagramUsername: string;
}) {
    let response;
    try {
        response = await api.updateSupportContacts({
            client: clientWithCredentials,
            body: {
                whatsappPhone,
                telegramChannel,
                telegramSupport,
                instagramUsername,
            },
        });
    } catch (error) {
        fail("Error while updating contacts:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Contacts updated successfully.");
        return response.data;
    }
    fail("Error while updating contacts:", response.error?.message || "Contacts update failed.");
}

/** Payload the item-create form hands over; dto goes as a JSON part, files as binary parts. */
export interface CreateItemPayload {
    dto: api.ItemCreateRequestDto;
    files: File[];
}

export async function createItem({ dto, files }: CreateItemPayload): Promise<ServiceResult<null>> {
    try {
        const response = await api.createItem({
            client: clientWithCredentials,
            body: {
                dto: new Blob([JSON.stringify(dto)], { type: "application/json" }) as never,
                files,
            },
        });

        if (response.status === 201) {
            logger.info("Item created successfully.");
            return { httpStatus: 201, message: "Item created successfully.", data: null };
        }
        logger.warn(`Item creation failed: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Item creation failed.",
            data: null,
        };
    } catch (error) {
        logger.error("Error during item creation:", error);
        return CommonUtils.handleError(error, "Item creation failed.");
    }
}

export async function createItemInstance(requestDto: api.ItemInstanceCreateRequestDto): Promise<ServiceResult<null>> {
    try {
        const response = await api.createItemInstance({ client: clientWithCredentials, body: requestDto });

        if (response.status === 201) {
            logger.info("Item instance created successfully.");
            return { httpStatus: 201, message: "Item instance created successfully.", data: null };
        }
        logger.warn(`Item instance creation failed: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Item instance creation failed.",
            data: null,
        };
    } catch (error) {
        logger.error("Error during item instance creation:", error);
        return CommonUtils.handleError(error, "Item instance creation failed.");
    }
}

export async function deleteOrder(requestDto: api.OrderDeleteRequestDto): Promise<ServiceResult<null>> {
    // The endpoint answers with no payload; the generated type still says `unknown`,
    // so the envelope is narrowed back to the null the callers expect.
    return callAdminApi(() => api.deleteOrder({ client: clientWithCredentials, body: requestDto }), {
        successMessage: "Order deleted successfully.",
        failureMessage: "Order deletion failed.",
    }) as Promise<ServiceResult<null>>;
}

export async function getOrderInfo(requestDto: {
    orderNumber: api.OrderNumber;
}): Promise<ServiceResult<api.OrderResponseDto | null>> {
    return callAdminApi(
        () => api.getOrderInfo({ client: clientWithCredentials, path: { orderNumber: requestDto.orderNumber } }),
        {
            successMessage: "Order info retrieved successfully.",
            failureMessage: "Failed to retrieve order info.",
        },
    );
}

export async function getClientInfo(requestDto: {
    clientId: api.Uuid;
}): Promise<ServiceResult<api.ClientResponseDto | null>> {
    return callAdminApi(
        // getClientAccountInfo is the admin lookup by id; getClientInfo is the client's own profile.
        () => api.getClientAccountInfo({ client: clientWithCredentials, path: { clientId: requestDto.clientId } }),
        {
            successMessage: "Client info retrieved successfully.",
            failureMessage: "Failed to retrieve client info.",
        },
    );
}

export async function setWarehouseAddress(requestDto: api.WarehouseAddressRequestDto): Promise<ServiceResult<null>> {
    try {
        const response = await api.setWarehouseAddress({ client: clientWithCredentials, body: requestDto });

        if (response.status === 201) {
            logger.info("Warehouse address set successfully.");
            return { httpStatus: 201, message: "Warehouse address set successfully.", data: null };
        }
        logger.warn(`Failed to set warehouse address: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Failed to set warehouse address.",
            data: null,
        };
    } catch (error) {
        logger.error("Error setting warehouse address:", error);
        return CommonUtils.handleError(error, "Failed to set warehouse address.");
    }
}

export async function checkWarehouseAddress(): Promise<ServiceResult<api.WarehouseAddressResponseDto>> {
    try {
        const response = await api.checkWarehouseAddress({ client: clientWithCredentials });

        if (response.status === 200) {
            logger.info("Warehouse address status checked successfully.");
            return {
                httpStatus: 200,
                message: "Warehouse address status checked successfully.",
                data: response.data ?? { addressExists: false },
            };
        }
        logger.warn(`Failed to check warehouse address status: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Failed to check warehouse address status.",
            data: { addressExists: false },
        };
    } catch (error) {
        logger.error("Error checking warehouse address status:", error);
        return {
            httpStatus: "ERROR",
            message: "Failed to check warehouse address status.",
            data: { addressExists: false },
        };
    }
}

export async function deleteWarehouseAddress(): Promise<ServiceResult<null>> {
    try {
        const response = await api.deleteWarehouseAddress({ client: clientWithCredentials });

        if (response.status === 200) {
            logger.info("Warehouse address deleted successfully.");
            return { httpStatus: 200, message: "Warehouse address deleted successfully.", data: null };
        }
        logger.warn(`Failed to delete warehouse address: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Failed to delete warehouse address.",
            data: null,
        };
    } catch (error) {
        logger.error("Error deleting warehouse address:", error);
        return CommonUtils.handleError(error, "Failed to delete warehouse address.");
    }
}

export async function getDeliveryTariff() {
    let response;
    try {
        response = await api.getAllDeliveryTariffPricings({
            client: clientWithCredentials,
        });
    } catch (error) {
        fail("Error while fetching delivery tariff:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Delivery tariff received.");
        return response.data;
    }
    fail("Error while fetching delivery tariff:", response.error?.message || "Tariff are not received.");
}

export async function deleteTariff(
    requestDto: api.DeliveryTariffPricingDeleteRequestDto,
): Promise<ServiceResult<null>> {
    try {
        const response = await api.deleteDeliveryTariffPricing({ client: clientWithCredentials, body: requestDto });

        if (response.status === 200) {
            logger.info("Tariff deleted successfully.");
            return { httpStatus: 200, message: "Tariff deleted successfully.", data: null };
        }
        logger.warn(`Tariff deletion failed: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Tariff deletion failed.",
            data: null,
        };
    } catch (error) {
        logger.error("Error during tariff deletion:", error);
        return CommonUtils.handleError(error, "Tariff deletion failed.");
    }
}

export async function createTariff(requestDto: api.DeliveryTariffPricingRequestDto): Promise<ServiceResult<null>> {
    try {
        const response = await api.createDeliveryTariffPricing({ client: clientWithCredentials, body: requestDto });

        if (response.status === 201) {
            logger.info("Tariff created successfully.");
            return { httpStatus: 201, message: "Tariff created successfully.", data: null };
        }
        logger.warn(`Tariff creation failed: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Tariff creation failed.",
            data: null,
        };
    } catch (error) {
        logger.error("Error during tariff creation:", error);
        return CommonUtils.handleError(error, "Tariff creation failed.");
    }
}

export async function toggleAIChat({ enabled }: api.AiAssistantToggleRequestDto) {
    try {
        const response = await api.toggleAiAssistant({
            client: clientWithCredentials,
            body: { enabled },
        });

        if (response.status === 200) {
            logger.info("AI toggled successfully.");
            return { httpStatus: 200, message: "AI toggled successfully.", data: null };
        }
        logger.warn(`AI toggle failed: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Failed to toggle AI.",
            data: null,
        };
    } catch (error) {
        logger.error("Error during AI toggle:", error);
        return CommonUtils.handleError(error, "Failed to toggle AI.");
    }
}

export async function getAIChatStatus() {
    try {
        const response = await api.getAiAssistantStatus({
            client: clientWithCredentials,
        });

        if (response.status === 200) {
            logger.info("AI status received.");
            return { httpStatus: 200, message: "AI status received successfully.", data: response.data ?? null };
        }
        logger.warn(`Failed to retrieve AI status: ${response.status}`);
        return {
            httpStatus: response.status ?? 500,
            message: response.error?.message || "Failed to retrieve AI status.",
            data: null,
        };
    } catch (error) {
        logger.error("Error retrieving AI status:", error);
        return CommonUtils.handleError(error, "Failed to retrieve AI status.");
    }
}

export async function makeHoldOrder(requestDto: api.OrderHoldRequestDto): Promise<ServiceResult<null>> {
    let response;
    try {
        response = await api.holdOrder({ client: clientWithCredentials, body: requestDto });
    } catch (error) {
        fail("Error hold order:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Hold created successfully.");
        return { httpStatus: 200, message: "Hold created successfully.", data: null };
    }

    throw new ApiError(response.error?.message || "Hold failed.", response.status, undefined, response.error?.name);
}

export async function makeManyHoldOrders({
    selectedItems,
    internalMessage,
    clientMessage,
}: {
    selectedItems: SelectedOrder[];
    internalMessage: api.OrderHoldRequestDto["internalMessage"];
    clientMessage: api.OrderHoldRequestDto["clientMessage"];
}) {
    const results = await Promise.allSettled(
        selectedItems.map((item) =>
            makeHoldOrder({
                orderNumber: item.orderId,
                internalMessage: internalMessage,
                clientMessage: clientMessage,
                expectedVersion: item.orderVersion,
            }),
        ),
    );

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
        throw new Error(`${failed.length} order(s) hold create failed.`);
    }

    return results;
}

export async function makeFailedOrder(requestDto: api.OrderFailRequestDto): Promise<ServiceResult<null>> {
    let response;
    try {
        response = await api.failOrder({ client: clientWithCredentials, body: requestDto });
    } catch (error) {
        fail("Error make failed order:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Order(s) marked as failed successfully.");
        return { httpStatus: 200, message: "Order(s) marked as failed successfully.", data: null };
    }

    throw new ApiError(
        response.error?.message || "Unsuccessfull failed order.",
        response.status,
        undefined,
        response.error?.name,
    );
}

export async function makeManyFailedOrders({
    selectedItems,
    internalMessage,
    clientMessage,
    failureKind,
}: {
    selectedItems: SelectedOrder[];
    internalMessage: api.OrderHoldRequestDto["internalMessage"];
    clientMessage: api.OrderHoldRequestDto["clientMessage"];
    failureKind: api.FailureKindEnum;
}) {
    const results = await Promise.allSettled(
        selectedItems.map((item) =>
            makeFailedOrder({
                orderNumber: item.orderId,
                internalMessage: internalMessage,
                clientMessage: clientMessage,
                failureKind,
                expectedVersion: item.orderVersion,
            }),
        ),
    );

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
        throw new Error(`${failed.length} order(s) can not be marked as failed.`);
    }

    return results;
}

export async function makeResumeOrder(requestDto: api.OrderResumeRequestDto): Promise<ServiceResult<null>> {
    let response;
    try {
        response = await api.resumeOrder({ client: clientWithCredentials, body: requestDto });
    } catch (error) {
        fail("Error resume order:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Order(s) are resumed successfully.");
        return { httpStatus: 200, message: "Order(s) are resumed successfully.", data: null };
    }

    throw new ApiError(
        response.error?.message || "Unsuccessfull resume of order.",
        response.status,
        undefined,
        response.error?.name,
    );
}

export async function makeManyResumeOrders({
    selectedItems,
    reason,
}: {
    selectedItems: SelectedOrder[];
    reason: string;
}) {
    const results = await Promise.allSettled(
        selectedItems.map((item) =>
            makeResumeOrder({
                orderNumber: item.orderId,
                reason,
                expectedVersion: item.orderVersion,
            }),
        ),
    );

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
        throw new Error(`${failed.length} order(s) can not be resumed.`);
    }

    return results;
}

export async function getOrderHistory(requestDto: { orderNumber: api.OrderNumber }) {
    return callAdminApi(
        () =>
            api.getOrderStatusHistory({
                client: clientWithCredentials,
                path: { orderNumber: requestDto.orderNumber },
            }),
        {
            successMessage: "Order history received.",
            failureMessage: "Failed to retrieve order history.",
        },
    );
}

// ============================= Order money =============================

export async function getOrderFinance(requestDto: { orderNumber: api.OrderNumber }) {
    return callAdminApi(
        () => api.getOrderFinance({ client: clientWithCredentials, path: { orderNumber: requestDto.orderNumber } }),
        {
            successMessage: "Order finance received.",
            failureMessage: "Failed to retrieve order finance.",
        },
    ) as Promise<ServiceResult<api.OrderFinanceResponseDto | null>>;
}

export async function getUnpaidOrders() {
    return callAdminApi(() => api.getUnpaidOrders({ client: clientWithCredentials }), {
        successMessage: "Unpaid orders received.",
        failureMessage: "Failed to retrieve unpaid orders.",
    }) as Promise<ServiceResult<api.UnpaidOrdersResponseDto | null>>;
}

export async function recordOrderPayment(requestDto: api.FinancePaymentRequestDto) {
    return callAdminApi(() => api.recordOrderPayment({ client: clientWithCredentials, body: requestDto }), {
        okStatus: 201,
        successMessage: "Payment recorded.",
        failureMessage: "Failed to record the payment.",
    }) as Promise<ServiceResult<null>>;
}

export async function receiveOrderDeposit(requestDto: api.FinanceDepositRequestDto) {
    return callAdminApi(() => api.receiveOrderDeposit({ client: clientWithCredentials, body: requestDto }), {
        okStatus: 201,
        successMessage: "Deposit receipt recorded.",
        failureMessage: "Failed to record the deposit receipt.",
    }) as Promise<ServiceResult<null>>;
}

export async function returnOrderDeposit(requestDto: api.FinanceDepositRequestDto) {
    return callAdminApi(() => api.returnOrderDeposit({ client: clientWithCredentials, body: requestDto }), {
        okStatus: 201,
        successMessage: "Deposit return recorded.",
        failureMessage: "Failed to record the deposit return.",
    }) as Promise<ServiceResult<null>>;
}

export async function withholdOrderDeposit(requestDto: api.FinanceDepositWithholdRequestDto) {
    return callAdminApi(() => api.withholdOrderDeposit({ client: clientWithCredentials, body: requestDto }), {
        okStatus: 201,
        successMessage: "Deposit withholding recorded.",
        failureMessage: "Failed to record the deposit withholding.",
    }) as Promise<ServiceResult<null>>;
}
