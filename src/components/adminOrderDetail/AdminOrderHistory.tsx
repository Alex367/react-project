import type * as api from "@/api/shared/schema";
import { cx } from "@/components/ui/cx";
import { formatDateTime } from "@/util/DateTimeUtils";
import { HiArrowNarrowRight } from "react-icons/hi";

const STATUS_TONES: Record<string, string> = {
    PLACED: "bg-info-50 text-info-700",
    DELIVERING: "bg-warning-50 text-warning-700",
    ACTIVE: "bg-success-50 text-success-700",
    // Black and grey are the two ends of the ink ramp: returning is still live, completed is done.
    RETURNING: "bg-default-200 text-foreground",
    COMPLETED: "bg-content2 text-foreground-500",
    CANCELLED: "bg-danger-50 text-danger-700",
};

const PROCESSING_STATE_LABELS: Record<api.OrderProcessingStateEnum, string> = {
    NORMAL: "Normal",
    ON_HOLD: "On hold",
    FAILED: "Failed",
};

const PROCESSING_STATE_TONES: Record<api.OrderProcessingStateEnum, string> = {
    NORMAL: "bg-success-50 text-success-700",
    ON_HOLD: "bg-warning-50 text-warning-700",
    FAILED: "bg-danger-50 text-danger-700",
};

function Pill({ children, className }: Readonly<{ children: React.ReactNode; className?: string }>) {
    return (
        <span
            className={cx("rounded-full px-2 py-0.5 text-xs font-medium", className ?? "bg-content2 text-foreground")}
        >
            {children}
        </span>
    );
}

/** `PLACED → DELIVERING`, or just the target when the entry did not move the order. */
function Transition({
    from,
    to,
    toneFor,
    labelFor,
}: Readonly<{
    from?: string;
    to: string;
    toneFor?: (value: string) => string;
    labelFor?: (value: string) => string;
}>) {
    const label = (value: string) => labelFor?.(value) ?? value;
    const tone = (value: string) => toneFor?.(value);

    return (
        <span className="inline-flex items-center gap-1.5">
            {from && from !== to && (
                <>
                    <Pill className={tone(from)}>{label(from)}</Pill>
                    <HiArrowNarrowRight aria-label="changed to" className="h-3 w-3 shrink-0 text-foreground-400" />
                </>
            )}
            <Pill className={tone(to)}>{label(to)}</Pill>
        </span>
    );
}

function HistoryEntry({ entry }: Readonly<{ entry: api.OrderStatusHistoryResponseDto }>) {
    const statusChanged = entry.fromStatus !== entry.toStatus;
    // The creation entry has no previous processing state — the order simply starts
    // out NORMAL, so showing "Processing: Normal" there says nothing.
    const processingChanged =
        entry.fromProcessingState !== undefined && entry.fromProcessingState !== entry.toProcessingState;

    return (
        <li className="relative pl-6 pb-5 last:pb-0">
            {/* Timeline rail: the dot marks this entry, the line joins it to the next one. */}
            <span aria-hidden className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-default-300" />
            <span aria-hidden className="absolute left-[4px] top-5 bottom-0 w-px bg-divider last:hidden" />

            <div className="flex flex-wrap items-center gap-2">
                {statusChanged && (
                    <Transition
                        from={entry.fromStatus}
                        to={entry.toStatus}
                        labelFor={(value) => value}
                        toneFor={(value) => STATUS_TONES[value]}
                    />
                )}

                {processingChanged && (
                    <span className="inline-flex items-center gap-1.5">
                        <span className="text-xs font-bold text-foreground">Processing:</span>
                        <Transition
                            from={entry.fromProcessingState}
                            to={entry.toProcessingState}
                            labelFor={(value) =>
                                PROCESSING_STATE_LABELS[value as api.OrderProcessingStateEnum] ?? value
                            }
                            toneFor={(value) => PROCESSING_STATE_TONES[value as api.OrderProcessingStateEnum]}
                        />
                    </span>
                )}

                {entry.forced && <Pill className="bg-purple-50 text-purple-700">Undo</Pill>}
            </div>

            {entry.reason && <p className="mt-1.5 text-sm text-foreground break-words">{entry.reason}</p>}

            <p className="mt-1 text-xs text-foreground-500">
                {formatDateTime(entry.changedAt)}
                {" · "}
                {/* No actor e-mail means the change came from the system, not a person. */}
                {entry.actorEmail ? `${entry.actorRole} · ${entry.actorEmail}` : `${entry.actorRole} · system`}
            </p>
        </li>
    );
}

function AdminOrderHistory({
    history,
    isPending,
}: Readonly<{
    history: api.OrderStatusHistoryResponseDto[] | null | undefined;
    isPending?: boolean;
}>) {
    // Newest first, without mutating the cached array.
    const entries = [...(history ?? [])].sort(
        (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
    );

    if (isPending) return <p className="text-sm text-foreground-500">Loading history…</p>;

    if (entries.length === 0) {
        return <p className="text-sm text-foreground-500">No changes recorded for this order yet.</p>;
    }

    return (
        <ol className="mt-1">
            {entries.map((entry, index) => (
                <HistoryEntry key={`${entry.changedAt}-${entry.toStatus}-${index}`} entry={entry} />
            ))}
        </ol>
    );
}

export default AdminOrderHistory;
