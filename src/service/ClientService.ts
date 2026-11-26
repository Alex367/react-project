import { clientWithCredentials } from "@/api/shared/clientManager";
import * as api from "@/api/shared/schema";
import { ApiError } from "@/util/ApiError";
import { fail, toErrorMessage } from "@/util/CommonUtils";

export async function getClientAccountInfo() {
    let response;
    try {
        response = await api.getClientInfo({
            client: clientWithCredentials,
        });
    } catch (error) {
        fail("Error client info:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Client info received.");
        return response.data;
    }

    throw new ApiError(
        response.error?.message || "Client info failed.",
        response.status,
        undefined,
        response.error?.name,
    );
}

export async function getClientOrderAll() {
    let response;
    try {
        response = await api.getClientOrders({
            client: clientWithCredentials,
        });
    } catch (error) {
        fail("Error client orders:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Client orders received.");
        return response.data?.orders;
    }
    fail("Error client orders:", "Client orders failed.");
}

export async function clientOrderCancellation({ orderNumber }: { orderNumber: string }) {
    let response;
    try {
        response = await api.cancelClientOrder({
            client: clientWithCredentials,
            body: {
                orderNumber,
            },
        });
    } catch (error) {
        fail("Error order cancellation:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Order was cancelled successfully.");
        return response.data;
    }
    fail("Error order cancellation:", response.error?.message || "Order cancellation failed.");
}

export async function clientChangePassword({
    currentPassword,
    newPassword,
    confirmationPassword,
}: api.ClientChangePasswordRequestDto) {
    let response;
    try {
        response = await api.changeClientPassword({
            client: clientWithCredentials,
            body: {
                currentPassword,
                newPassword,
                confirmationPassword,
            },
        });
    } catch (error) {
        fail("Error while changing password:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Password successfully changed.");
        return response.data;
    }
    fail("Error while changing password:", response.error?.message || "Change password failed.");
}

export async function createPreReserveItems({ startDate, endDate, items }: api.OrderPreReserveRequestDto) {
    let response;
    try {
        response = await api.preReserveClientOrder({
            client: clientWithCredentials,
            body: {
                startDate,
                endDate,
                items,
            },
        });
    } catch (error) {
        fail("Error while pre-reserving item:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Pre-reserve item was created.");
        return response.data;
    }
    fail("Error while pre-reserving item:", response.error?.message || "Pre-reserve item is failed.");
}

export async function clearPreReservation() {
    let response;
    try {
        response = await api.clearPreReservedClientOrder({
            client: clientWithCredentials,
        });
    } catch (error) {
        fail("Error while clearing pre-reservation:", toErrorMessage(error));
    }

    if (response.status === 204) {
        console.info("Pre-reservation was cleared.");
        return response.data;
    }
    fail("Error while clearing pre-reservation:", response.error?.message || "Clearing pre-reservation is failed.");
}

export async function calculateRentalCost({
    startDate,
    endDate,
    items,
}: {
    startDate: string;
    endDate: string;
    items: { itemName: string; quantity: number }[];
}) {
    let response;
    try {
        response = await api.calculateRentalCost({
            client: clientWithCredentials,
            body: {
                startDate,
                endDate,
                items,
            },
        });
    } catch (error) {
        fail("Error while calculation rental cost:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Rental cost is calculated successfully.");
        return response.data;
    }
    fail("Error while calculation rental cost:", response.error?.message || "Calculation of rental cost is failed.");
}

export async function createClientOrder({
    startDate,
    endDate,
    latlng,
    paymentMethod,
    deliveryInfo,
    items,
}: api.OrderCreateRequestDto) {
    let response;
    try {
        response = await api.createClientOrder({
            client: clientWithCredentials,
            body: {
                startDate,
                endDate,
                latlng,
                paymentMethod,
                deliveryInfo,
                items,
            },
        });
    } catch (error) {
        fail("Error while creating an order:", toErrorMessage(error));
    }

    if (response.status === 201) {
        console.info("Order was created.");
        return response.data;
    }
    fail("Error while creating an order:", response.error?.message || "Order is failed.");
}

export async function getClientOrderDetails({ orderNumber }: { orderNumber: string }) {
    let response;
    try {
        response = await api.getClientOrderInfo({
            client: clientWithCredentials,
            path: {
                orderNumber,
            },
        });
    } catch (error) {
        fail("Error while fetching client order info:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Client order info received.");
        return response.data;
    }
    fail("Error while fetching client order info:", "Fetching client order info failed.");
}

export async function patchOrderAddress({ orderNumber, latlng }: { orderNumber: string; latlng: string }) {
    let response;
    try {
        response = await api.updateClientOrderAddress({
            client: clientWithCredentials,
            query: {
                orderNumber,
                latlng,
            },
        });
    } catch (error) {
        fail("Error while changing address:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Order address changed successfully.");
        return response.data;
    }

    const message = response.error?.message || "Failed to change order address";
    console.warn(`Failed to change order address: ${message}`);
    fail("Error while changing address:", message);
}

export async function extendRentalClientOrder({ orderNumber, extraDays }: { orderNumber: string; extraDays: number }) {
    let response;
    try {
        response = await api.extendClientOrder({
            client: clientWithCredentials,
            body: {
                orderNumber,
                extraDays,
            },
        });
    } catch (error) {
        fail("Error while extending order period:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Order period extended successfully.");
        return response.data;
    }

    const message = response.error?.message || "Failed to extend order period";
    console.warn(`Failed to extend order period: ${message}`);
    fail("Error while extending order period:", message);
}

export async function calculateDeliveryCost({ items }: api.DeliveryCostCalculationRequestDto) {
    let response;
    try {
        response = await api.calculateDeliveryCost({
            client: clientWithCredentials,
            body: {
                items,
            },
        });
    } catch (error) {
        fail("Error while calculation delivery cost:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Delivery cost is calculated successfully.");
        return response.data;
    }
    fail(
        "Error while calculation delivery cost:",
        response.error?.message || "Calculation of delivery cost is failed.",
    );
}
