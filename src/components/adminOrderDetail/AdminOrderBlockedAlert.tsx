import { IoPlayOutline } from "react-icons/io5";
import type * as api from "@/api/shared/schema";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import HintTooltip from "@/components/ui/HintTooltip";
import { formatDateTime } from "@/util/DateTimeUtils";

/**
 * A held or failed order stops everything else on the page, so it gets the one
 * banner there is, with the way out right in it. The when/why/who come from the
 * history; while that is missing the banner still shows, just without them.
 */
function AdminOrderBlockedAlert({
    order,
    entry,
    isResumeDisabled,
    resumeBlockedReason,
    onResume,
}: Readonly<{
    order: api.OrderResponseDto;
    entry: api.OrderStatusHistoryResponseDto | undefined;
    isResumeDisabled: boolean;
    resumeBlockedReason: string;
    onResume: () => void;
}>) {
    const isOnHold = order.processingState === "ON_HOLD";
    if (!isOnHold && order.processingState !== "FAILED") return null;

    const state = isOnHold ? "On hold" : "Failed";

    return (
        <Alert
            tone={isOnHold ? "warning" : "danger"}
            className="mb-6"
            title={entry ? `${state} since ${formatDateTime(entry.changedAt)}` : state}
        >
            {entry?.reason && <p className="break-words">Reason: {entry.reason}</p>}
            {entry && (
                <p className="mt-1 text-xs opacity-80">
                    {entry.actorEmail ? `${entry.actorRole} · ${entry.actorEmail}` : `${entry.actorRole} · system`}
                </p>
            )}

            <div className="mt-3">
                {isResumeDisabled ? (
                    <p className="text-xs font-medium">{resumeBlockedReason}</p>
                ) : (
                    <HintTooltip hint="Return a held or failed order to normal processing.">
                        <Button
                            size="sm"
                            variant="secondary"
                            onPress={onResume}
                            startContent={<IoPlayOutline aria-hidden className="h-5 w-5" />}
                        >
                            Resume
                        </Button>
                    </HintTooltip>
                )}
            </div>
        </Alert>
    );
}

export default AdminOrderBlockedAlert;
