import type * as api from "@/api/shared/schema";
import type { SelectedOrder } from "@/components/adminOrders/orderBoardTypes";

/** The history entry that put the order into its current hold or failure, newest first. */
export function findCurrentProcessingEntry(
    order: api.OrderResponseDto,
    history: api.OrderStatusHistoryResponseDto[] | null | undefined,
) {
    if (order.processingState !== "ON_HOLD" && order.processingState !== "FAILED") return undefined;

    return [...(history ?? [])]
        .filter((entry) => entry.toProcessingState === order.processingState)
        .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())
        .at(0);
}

/** The bulk modals work on a selection; a detail page is just a selection of one. */
export function toSelectedOrder(order: api.OrderResponseDto): SelectedOrder {
    return {
        orderId: order.orderNumber,
        orderCategory: order.status,
        orderProcessingState: order.processingState,
        orderVersion: order.version ?? 0,
        failureKind: order.failureKind ?? "RETRYABLE",
    };
}

export interface OrderProcessingRules {
    isClosed: boolean;
    isPauseDisabled: boolean;
    isFailedDisabled: boolean;
    isResumeDisabled: boolean;
    isUndoDisabled: boolean;
}

export function orderProcessingRules(order: api.OrderResponseDto, isOwner: boolean): OrderProcessingRules {
    const isNormal = order.processingState === "NORMAL";
    const isOnHold = order.processingState === "ON_HOLD";
    const isFailed = order.processingState === "FAILED";
    const isClosed = order.status === "COMPLETED" || order.status === "CANCELLED";
    const isPlaced = order.status === "PLACED";

    // Same rules as the order board's bulk actions, narrowed to this one order.
    return {
        isClosed,
        isPauseDisabled: !isNormal || isClosed,
        isFailedDisabled: !(isNormal || isOnHold) || isClosed,
        isResumeDisabled:
            isClosed || !(isOwner || isOnHold || (isFailed && order.failureKind === "RETRYABLE")) || isNormal,
        isUndoDisabled: !isOwner || isClosed || isPlaced,
    };
}

/**
 * Why a held or failed order cannot be resumed by this user. Past the closed
 * check, the only way the resume rule refuses a blocked order is a failure the
 * step cannot repeat, which only the owner may push through.
 */
export function resumeBlockedReason(rules: OrderProcessingRules): string {
    return rules.isClosed ? "Closed orders can't be resumed." : "Only the owner can resume a non-retryable failure.";
}

export type ManageAction = "resume" | "pause" | "fail" | "undo" | "delete";

/** What the order's action menu lists and which of it is off right now; Undo is an owner tool, so admins never see it. */
export function manageMenuModel(rules: OrderProcessingRules, isOwner: boolean, canDelete: boolean) {
    const processing: ManageAction[] = isOwner ? ["resume", "pause", "fail", "undo"] : ["resume", "pause", "fail"];
    const offByAction: Record<ManageAction, boolean> = {
        resume: rules.isResumeDisabled,
        pause: rules.isPauseDisabled,
        fail: rules.isFailedDisabled,
        undo: rules.isUndoDisabled,
        delete: !canDelete,
    };

    return {
        processing,
        disabled: (Object.keys(offByAction) as ManageAction[]).filter((action) => offByAction[action]),
    };
}

export type ManageMenuModel = ReturnType<typeof manageMenuModel>;
