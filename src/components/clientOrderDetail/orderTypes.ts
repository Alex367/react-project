import type * as api from "@/api/shared/schema";
import type { GeoLocation } from "@/context/CartContext";

/** Shared shape for the order-extension flow. */
export interface OrderExtensionProps {
    onClose: () => void;
    orderStartDate: api.Timestamp;
    orderEndDate: api.Timestamp;
    maxExtensionEndDate: api.Timestamp;
    orderNumber: api.OrderNumber;
}

export interface OrderLocationProps {
    onClose: () => void;
    location: GeoLocation;
    orderNumber: api.OrderNumber;
}

/** The backend also returns maxExtensionEndDate; the OpenAPI spec does not declare it yet. */
export type OrderWithExtension = api.OrderResponseDto & { maxExtensionEndDate?: api.Timestamp };
