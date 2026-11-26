export const MIN_SEARCH_LENGTH = 2;
export const MIN_SEARCH_ORDERS_LENGTH = 5;
export const SEARCH_DEBOUNCE_DELAY = 300;
export const ORDER_STATUS = {
    PLACED: "PLACED",
    DELIVERING: "DELIVERING",
    ACTIVE: "ACTIVE",
    RETURNING: "RETURNING",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED",
} as const;

export type OrderStatusKey = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
