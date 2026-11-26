// Values are kept in a separate object so Object.keys/values never pick up the helper methods.
const values = {
    PLACED: "Placed",
    DELIVERING: "Delivering",
    ACTIVE: "Active",
    RETURNING: "Returning",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
} as const;

export type OrderStatus = (typeof values)[keyof typeof values];

const OrderStatusEnum = Object.freeze({
    ...values,

    fromString(value: string): OrderStatus {
        const cleanedValue = value.trim().toLowerCase();
        const match = Object.values(values).find((status) => status.toLowerCase() === cleanedValue);
        if (match) return match;
        throw new Error(`Unknown order status: ${value}`);
    },

    getKeysLowerCase(): string[] {
        return Object.keys(values).map((key) => key.toLowerCase());
    },

    getValues(): OrderStatus[] {
        return Object.values(values);
    },
});

export default OrderStatusEnum;
