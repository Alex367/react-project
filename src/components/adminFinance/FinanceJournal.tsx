import type * as api from "@/api/shared/schema";
import Card from "@/components/ui/Card";
import { ChargeRow, PaymentRow } from "@/components/adminOrderDetail/AdminOrderLedgers";
import { useFinanceEvents } from "@/hooks/useOwnerFinance";
import type { ReportPeriod } from "@/service/OwnerService";
import ReportState from "./ReportState";

type JournalEntry =
    { ledger: "charge"; row: api.OrderChargeResponseDto } | { ledger: "payment"; row: api.OrderPaymentResponseDto };

/** Both ledgers as one story, newest business date first, the latest recorded first within a day. */
function journalOf(events: api.FinanceEventsResponseDto): JournalEntry[] {
    const entries: JournalEntry[] = [
        ...events.charges.map((row) => ({ ledger: "charge" as const, row })),
        ...events.payments.map((row) => ({ ledger: "payment" as const, row })),
    ];
    return entries.sort(
        (a, b) => b.row.occurredOn.localeCompare(a.row.occurredOn) || b.row.recordedAt.localeCompare(a.row.recordedAt),
    );
}

/**
 * Every money event of the period across all orders — what was billed and what
 * moved — each linked to its order. Mistakes are fixed from the order's page,
 * where the whole ledger of that order is in view.
 */
function FinanceJournal({ period }: Readonly<{ period: ReportPeriod }>) {
    const events = useFinanceEvents(period);

    return (
        <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Journal</h2>
            {events.data && (
                <p className="mt-1 text-xs text-foreground-500">
                    {events.data.charges.length} billed · {events.data.payments.length} money{" "}
                    {events.data.payments.length === 1 ? "movement" : "movements"}. Reversals show as their own rows.
                </p>
            )}

            <div className="mt-6">
                <ReportState
                    isPending={events.isPending}
                    error={events.error}
                    onRetry={() => void events.refetch()}
                    what="the journal"
                >
                    {events.data &&
                        (events.data.charges.length + events.data.payments.length === 0 ? (
                            <p className="py-6 text-sm text-foreground-500">No money moved in this period.</p>
                        ) : (
                            <ul className="space-y-3">
                                {journalOf(events.data).map((entry) =>
                                    entry.ledger === "charge" ? (
                                        <ChargeRow key={`charge-${entry.row.id}`} charge={entry.row} showOrder />
                                    ) : (
                                        <PaymentRow key={`payment-${entry.row.id}`} payment={entry.row} showOrder />
                                    ),
                                )}
                            </ul>
                        ))}
                </ReportState>
            </div>
        </Card>
    );
}

export default FinanceJournal;
