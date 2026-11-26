import { clientWithCredentials } from "@/api/shared/clientManager";
import * as api from "@/api/shared/schema";
import { ApiError } from "@/util/ApiError";
import { fail, toErrorMessage } from "@/util/CommonUtils";

/** Row shape the admin order table passes into the bulk actions. */
interface SelectedOrder {
    orderId: api.OrderNumber;
    orderVersion: number | undefined;
}

export async function getAdminAccountInfo() {
    let response;
    try {
        response = await api.getEmployeeInfo({
            client: clientWithCredentials,
        });
    } catch (error) {
        fail("Error admin info:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Admin info received.");
        return response.data;
    }
    throw new ApiError(
        response.error?.message || "Admin info failed.",
        response.status,
        undefined,
        response.error?.name,
    );
}

export async function getAdminAllOrders({
    status,
    lastId = undefined,
    lastStartDate = undefined,
    size = undefined,
    dateSort = undefined,
}: api.GetAllOrdersData["query"]) {
    let response;
    try {
        response = await api.getAllOrders({
            client: clientWithCredentials,
            query: {
                status,
                lastId,
                lastStartDate,
                size,
                dateSort,
            },
        });
    } catch (error) {
        fail("Error while receiving orders:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("All orders received.");
        return response.data?.orders;
    }
    fail("Error while receiving orders:", "Failed to receive all orders.");
}

export async function patchAdminOrderStatus({
    orderNumber,
    status,
    reason,
    expectedVersion,
}: api.UpdateOrderStatusData["query"]) {
    let response;
    try {
        response = await api.updateOrderStatus({
            client: clientWithCredentials,
            query: {
                orderNumber,
                status,
                reason,
                expectedVersion,
            },
        });
    } catch (error) {
        fail("Error while patching order status:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Order status successfully patched.");
        return response.data;
    }
    fail("Error while patching order status:", "Failed to patch order status.");
}

export async function patchManyOrderStatuses({
    selectedItems,
    nextStatus,
    reasonText,
}: {
    selectedItems: SelectedOrder[];
    nextStatus: api.OrderStatusEnum;
    reasonText: string;
}) {
    const results = await Promise.allSettled(
        selectedItems.map((item) =>
            patchAdminOrderStatus({
                orderNumber: item.orderId,
                status: nextStatus,
                reason: reasonText,
                expectedVersion: item.orderVersion,
            }),
        ),
    );

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
        throw new Error(`${failed.length} order status update(s) failed.`);
    }

    return results;
}

export async function deleteAdminOrder({ orderNumber }: { orderNumber: string }) {
    let response;
    try {
        response = await api.deleteOrder({
            client: clientWithCredentials,
            body: {
                orderNumber,
            },
        });
    } catch (error) {
        fail("Error while deleting order:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Deleted successfully.");
        return response.data;
    }
    fail("Error while deleting order:", "Failed to delete order.");
}

export async function deleteManyOrders({ selectedItems }: { selectedItems: SelectedOrder[] }) {
    const results = await Promise.allSettled(
        selectedItems.map((item) =>
            deleteAdminOrder({
                orderNumber: item.orderId,
            }),
        ),
    );

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
        throw new Error(`${failed.length} delete operation failed.`);
    }

    return results;
}

export async function searchAllOrders({ query = "" }) {
    let response;
    try {
        response = await api.searchOrders({
            client: clientWithCredentials,
            query: {
                query,
            },
        });
    } catch (error) {
        fail("Error searching orders:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Search orders completed.");
        return response.data;
    }
    fail("Error searching orders:", "Search orders failed.");
}
