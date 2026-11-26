import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import AdminOrderBlockedAlert from "@/components/adminOrderDetail/AdminOrderBlockedAlert";
import { orderResponse } from "@/test/config/fixtures";

const holdEntry: api.OrderStatusHistoryResponseDto = {
    fromStatus: "DELIVERING",
    toStatus: "DELIVERING",
    fromProcessingState: "NORMAL",
    toProcessingState: "ON_HOLD",
    reason: "Client not at home",
    actorRole: "ADMIN",
    actorEmail: "admin@equiply.rent",
    forced: false,
    changedAt: "2026-09-20T15:30:00.000Z",
};

function renderAlert({
    processingState,
    entry,
    isResumeDisabled = false,
    onResume = vi.fn(),
}: {
    processingState: api.OrderProcessingStateEnum;
    entry?: api.OrderStatusHistoryResponseDto;
    isResumeDisabled?: boolean;
    onResume?: () => void;
}) {
    return render(
        <AdminOrderBlockedAlert
            order={orderResponse({ processingState })}
            entry={entry}
            isResumeDisabled={isResumeDisabled}
            resumeBlockedReason="Only the owner can resume a non-retryable failure."
            onResume={onResume}
        />,
    );
}

afterEach(cleanup);

describe("AdminOrderBlockedAlert", () => {
    it("stays out of the way while processing is normal", () => {
        const { container } = renderAlert({ processingState: "NORMAL" });

        expect(container.innerHTML).toBe("");
    });

    it("tells why and by whom the order is held, and offers the way out", () => {
        const onResume = vi.fn();
        renderAlert({ processingState: "ON_HOLD", entry: holdEntry, onResume });

        expect(screen.getByText(/^On hold since/)).toBeTruthy();
        expect(screen.getByText("Reason: Client not at home")).toBeTruthy();
        expect(screen.getByText("ADMIN · admin@equiply.rent")).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "Resume" }));
        expect(onResume).toHaveBeenCalledOnce();
    });

    it("still shows the block while the history is missing", () => {
        renderAlert({ processingState: "ON_HOLD" });

        expect(screen.getByText("On hold")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy();
    });

    it("says why the order cannot be resumed instead of offering a dead button", () => {
        renderAlert({ processingState: "FAILED", isResumeDisabled: true });

        expect(screen.getByText("Failed")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Resume" })).toBeNull();
        expect(screen.getByText("Only the owner can resume a non-retryable failure.")).toBeTruthy();
    });
});
