import type { Dispatch, SetStateAction } from "react";
import type * as api from "@/api/shared/schema";

/** Row identity used by the admin order board's bulk selection. */
export interface SelectedOrder {
    orderId: api.Uuid;
    orderCategory?: string;
    orderProcessingState?: string;
    orderVersion: number;
    failureKind: api.FailureKindEnum;
}

export interface SelectionProps {
    selectedItems: SelectedOrder[];
    setSelectedItems: Dispatch<SetStateAction<SelectedOrder[]>>;
}

export type OrderStatusKey = "PLACED" | "DELIVERING" | "ACTIVE" | "RETURNING" | "COMPLETED" | "CANCELLED";

/** Which orders a focused lane shows, by where their processing stands. */
export type ProcessingFilter = "ALL" | "ON_HOLD" | "FAILED";

/** The one lane shown on its own, wide, with the filter it is narrowed by. */
export interface LaneFocus {
    status: OrderStatusKey;
    filter: ProcessingFilter;
}
