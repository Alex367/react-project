import type * as api from "@/api/shared/schema";
import type { SelectedOrder } from "@/components/adminOrders/orderBoardTypes";

/** A spec-complete order, so tests exercise the fields the API really returns. */
export function orderResponse(overrides: Partial<api.OrderResponseDto> = {}): api.OrderResponseDto {
    return {
        orderNumber: "ORD-260408-52BAE",
        orderId: "550e8400-e29b-41d4-a716-446655440000",
        clientId: "550e8400-e29b-41d4-a716-446655440001",
        clientName: "Maria Kovalenko",
        startDate: "2026-04-10T00:00:00.000Z",
        endDate: "2026-04-17T00:00:00.000Z",
        status: "ACTIVE",
        deliveryInfo: { priorityDelivery: false, deliveryTime: "10:00:00" },
        priceInfo: {
            paymentMethod: "CASH",
            currency: "IDR",
            rentalCost: "150000",
            securityDeposit: "50000",
            priorityDeliveryCost: "0",
            totalCost: "200000",
        },
        latlng: "-8.409518, 115.188919",
        orderItems: [],
        ...overrides,
    };
}

const REVERSED_ID = "5f4d9b6e-0000-0000-0000-000000000001";

/**
 * An order that still owes part of its rental and has not taken its deposit yet.
 * Its money rows cover the reversal rule: one payment already reversed, the
 * reversal itself, and one payment still open.
 */
export function orderFinanceResponse(
    overrides: Partial<api.OrderFinanceResponseDto> = {},
): api.OrderFinanceResponseDto {
    return {
        orderNumber: "ORD-260923-52BAE",
        currency: "IDR",
        charged: "2800000",
        paid: "1000000",
        due: "1800000",
        depositCharged: "3760000",
        depositReceived: "0",
        depositReturned: "0",
        depositHeld: "0",
        depositWithheld: "0",
        charges: [
            {
                id: "c1",
                kind: "RENTAL",
                amount: "1400000",
                currency: "IDR",
                occurredOn: "2026-09-23",
                itemName: "PlayStation 5",
                serialNumber: "PS5-12345",
                recordedAt: "2026-09-23T07:00:00.000Z",
                recordedBy: "SYSTEM",
            },
        ],
        payments: [
            {
                id: REVERSED_ID,
                kind: "PAYMENT_RECEIVED",
                amount: "1000000",
                currency: "IDR",
                method: "CASH",
                occurredOn: "2026-09-23",
                recordedAt: "2026-09-23T08:00:00.000Z",
                recordedBy: "ADMIN",
            },
            {
                id: "p2",
                kind: "PAYMENT_RECEIVED",
                amount: "-1000000",
                currency: "IDR",
                method: "CASH",
                occurredOn: "2026-09-23",
                reversalOf: REVERSED_ID,
                recordedAt: "2026-09-23T09:00:00.000Z",
                recordedBy: "OWNER",
            },
            {
                id: "p3",
                kind: "PAYMENT_RECEIVED",
                amount: "500000",
                currency: "IDR",
                method: "CASH",
                occurredOn: "2026-09-23",
                recordedAt: "2026-09-23T10:00:00.000Z",
                recordedBy: "ADMIN",
            },
        ],
        ...overrides,
    };
}

/** A bulk-selection row with the defaults the admin order board falls back to. */
export function selectedOrder(overrides: Partial<SelectedOrder> = {}): SelectedOrder {
    return {
        orderId: "ORD-260408-52BAE",
        orderVersion: 0,
        failureKind: "RETRYABLE",
        ...overrides,
    };
}
