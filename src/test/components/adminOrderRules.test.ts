import { describe, expect, it } from "vitest";
import type * as api from "@/api/shared/schema";
import {
    findCurrentProcessingEntry,
    manageMenuModel,
    orderProcessingRules,
    resumeBlockedReason,
    toSelectedOrder,
} from "@/components/adminOrderDetail/adminOrderRules";
import { orderResponse } from "@/test/config/fixtures";

// A delivering order in normal processing, the state most of the rules start from.
function order(overrides: Partial<api.OrderResponseDto> = {}): api.OrderResponseDto {
    return orderResponse({ status: "DELIVERING", processingState: "NORMAL", version: 4, ...overrides });
}

function entry(
    toProcessingState: api.OrderProcessingStateEnum,
    changedAt: string,
    reason?: string,
): api.OrderStatusHistoryResponseDto {
    return {
        fromStatus: "DELIVERING",
        toStatus: "DELIVERING",
        fromProcessingState: "NORMAL",
        toProcessingState,
        reason,
        actorRole: "ADMIN",
        forced: false,
        changedAt,
    };
}

describe("orderProcessingRules", () => {
    it.each`
        status          | state        | failureKind        | isOwner  | pause    | fail     | resume   | undo
        ${"PLACED"}     | ${"NORMAL"}  | ${undefined}       | ${false} | ${false} | ${false} | ${true}  | ${true}
        ${"PLACED"}     | ${"NORMAL"}  | ${undefined}       | ${true}  | ${false} | ${false} | ${true}  | ${true}
        ${"DELIVERING"} | ${"NORMAL"}  | ${undefined}       | ${false} | ${false} | ${false} | ${true}  | ${true}
        ${"DELIVERING"} | ${"NORMAL"}  | ${undefined}       | ${true}  | ${false} | ${false} | ${true}  | ${false}
        ${"DELIVERING"} | ${"ON_HOLD"} | ${undefined}       | ${false} | ${true}  | ${false} | ${false} | ${true}
        ${"DELIVERING"} | ${"FAILED"}  | ${"RETRYABLE"}     | ${false} | ${true}  | ${true}  | ${false} | ${true}
        ${"DELIVERING"} | ${"FAILED"}  | ${"NON_RETRYABLE"} | ${false} | ${true}  | ${true}  | ${true}  | ${true}
        ${"DELIVERING"} | ${"FAILED"}  | ${"NON_RETRYABLE"} | ${true}  | ${true}  | ${true}  | ${false} | ${false}
        ${"DELIVERING"} | ${"FAILED"}  | ${undefined}       | ${false} | ${true}  | ${true}  | ${true}  | ${true}
        ${"ACTIVE"}     | ${"NORMAL"}  | ${undefined}       | ${true}  | ${false} | ${false} | ${true}  | ${false}
        ${"COMPLETED"}  | ${"NORMAL"}  | ${undefined}       | ${true}  | ${true}  | ${true}  | ${true}  | ${true}
        ${"COMPLETED"}  | ${"ON_HOLD"} | ${undefined}       | ${true}  | ${true}  | ${true}  | ${true}  | ${true}
        ${"CANCELLED"}  | ${"FAILED"}  | ${"RETRYABLE"}     | ${false} | ${true}  | ${true}  | ${true}  | ${true}
    `(
        "$status/$state/$failureKind, owner=$isOwner: pause off=$pause, fail off=$fail, resume off=$resume, undo off=$undo",
        ({ status, state, failureKind, isOwner, pause, fail, resume, undo }) => {
            const rules = orderProcessingRules(order({ status, processingState: state, failureKind }), isOwner);

            expect(rules.isPauseDisabled).toBe(pause);
            expect(rules.isFailedDisabled).toBe(fail);
            expect(rules.isResumeDisabled).toBe(resume);
            expect(rules.isUndoDisabled).toBe(undo);
        },
    );

    it("counts completed and cancelled orders as closed, whatever their processing state", () => {
        expect(orderProcessingRules(order({ processingState: "ON_HOLD" }), false).isClosed).toBe(false);
        expect(orderProcessingRules(order({ status: "COMPLETED" }), false).isClosed).toBe(true);
        expect(orderProcessingRules(order({ status: "CANCELLED", processingState: "FAILED" }), false).isClosed).toBe(
            true,
        );
    });
});

describe("resumeBlockedReason", () => {
    it("blames the closed status first", () => {
        const rules = orderProcessingRules(order({ status: "COMPLETED", processingState: "ON_HOLD" }), true);

        expect(resumeBlockedReason(rules)).toBe("Closed orders can't be resumed.");
    });

    it("otherwise points at the owner for a failure that cannot be retried", () => {
        const rules = orderProcessingRules(order({ processingState: "FAILED", failureKind: "NON_RETRYABLE" }), false);

        expect(resumeBlockedReason(rules)).toBe("Only the owner can resume a non-retryable failure.");
    });
});

describe("manageMenuModel", () => {
    const normal = orderProcessingRules(order(), true);

    it("lists Undo for the owner only", () => {
        expect(manageMenuModel(normal, true, false).processing).toEqual(["resume", "pause", "fail", "undo"]);
        expect(manageMenuModel(normal, false, false).processing).toEqual(["resume", "pause", "fail"]);
    });

    it("turns off exactly what the rules refuse, and Delete until the order is closed", () => {
        expect(manageMenuModel(normal, true, false).disabled).toEqual(["resume", "delete"]);
        expect(manageMenuModel(normal, true, true).disabled).toEqual(["resume"]);

        const closed = orderProcessingRules(order({ status: "COMPLETED" }), true);
        expect(manageMenuModel(closed, true, true).disabled).toEqual(["resume", "pause", "fail", "undo"]);
    });
});

describe("findCurrentProcessingEntry", () => {
    const history = [
        entry("ON_HOLD", "2026-09-20T10:00:00.000Z", "first hold"),
        entry("NORMAL", "2026-09-20T11:00:00.000Z"),
        entry("ON_HOLD", "2026-09-20T12:00:00.000Z", "second hold"),
        entry("FAILED", "2026-09-20T13:00:00.000Z", "failure"),
    ];

    it("picks the newest entry into the current state", () => {
        expect(findCurrentProcessingEntry(order({ processingState: "ON_HOLD" }), history)?.reason).toBe("second hold");
        expect(findCurrentProcessingEntry(order({ processingState: "FAILED" }), history)?.reason).toBe("failure");
    });

    it("has nothing to say while processing is normal or the history is missing", () => {
        expect(findCurrentProcessingEntry(order(), history)).toBeUndefined();
        expect(findCurrentProcessingEntry(order({ processingState: "ON_HOLD" }), null)).toBeUndefined();
    });
});

describe("toSelectedOrder", () => {
    it("carries the order's identity, state and version into a selection of one", () => {
        expect(toSelectedOrder(order({ processingState: "FAILED", failureKind: "NON_RETRYABLE" }))).toEqual({
            orderId: "ORD-260408-52BAE",
            orderCategory: "DELIVERING",
            orderProcessingState: "FAILED",
            orderVersion: 4,
            failureKind: "NON_RETRYABLE",
        });
    });

    it("falls back to version 0 and a retryable failure kind", () => {
        expect(toSelectedOrder(order({ version: undefined }))).toMatchObject({
            orderVersion: 0,
            failureKind: "RETRYABLE",
        });
    });
});
