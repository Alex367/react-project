import { useMemo } from "react";
import { Link } from "react-router-dom";
import type * as api from "@/api/shared/schema";
import Button from "@/components/ui/Button";
import HintTooltip from "@/components/ui/HintTooltip";
import { cx } from "@/components/ui/cx";
import PricingUtils from "@/util/PricingUtils";
import { formatDate } from "@/util/DateTimeUtils";
import { routes } from "@/config/routes";
import { CHARGE_KIND_LABELS, PAYMENT_KIND_LABELS } from "./moneyLabels";

function Pill({ children, className }: Readonly<{ children: React.ReactNode; className?: string }>) {
    return (
        <span
            className={cx("rounded-full px-2 py-0.5 text-xs font-medium", className ?? "bg-content2 text-foreground")}
        >
            {children}
        </span>
    );
}

/** The order a row belongs to, for lists that span orders; on an order's own page it is left out. */
function OrderLink({ orderNumber }: Readonly<{ orderNumber: string }>) {
    return (
        <Link
            to={routes.employeeAdminOrderDetail({ orderNumber })}
            className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
            {orderNumber}
        </Link>
    );
}

export function ChargeRow({
    charge,
    showOrder = false,
}: Readonly<{ charge: api.OrderChargeResponseDto; showOrder?: boolean }>) {
    const isNegative = Number(charge.amount) < 0;

    return (
        <li className="flex items-start justify-between gap-3 border-b border-divider pb-3 last:border-none last:pb-0">
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    {showOrder && charge.orderNumber && <OrderLink orderNumber={charge.orderNumber} />}
                    <Pill>{CHARGE_KIND_LABELS[charge.kind]}</Pill>
                    {charge.reversalOf && <Pill className="bg-danger-50 text-danger-700">Reversal</Pill>}
                    {charge.itemName && (
                        <span className="min-w-0 break-words text-sm text-foreground-600">
                            {charge.itemName}
                            {charge.serialNumber ? ` · ${charge.serialNumber}` : ""}
                        </span>
                    )}
                </div>
                <p className="mt-1 text-xs text-foreground-500">{formatDate(charge.occurredOn)}</p>
            </div>
            <span
                className={cx(
                    "shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums",
                    isNegative && "text-danger-600",
                )}
            >
                {PricingUtils.formatMoney(Number(charge.amount), charge.currency)}
            </span>
        </li>
    );
}

export function PaymentRow({
    payment,
    canReverse = false,
    onReverse,
    showOrder = false,
}: Readonly<{
    payment: api.OrderPaymentResponseDto;
    canReverse?: boolean;
    onReverse?: () => void;
    showOrder?: boolean;
}>) {
    const isNegative = Number(payment.amount) < 0;

    return (
        <li className="flex items-start justify-between gap-3 border-b border-divider pb-3 last:border-none last:pb-0">
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    {showOrder && payment.orderNumber && <OrderLink orderNumber={payment.orderNumber} />}
                    <Pill>{PAYMENT_KIND_LABELS[payment.kind]}</Pill>
                    {payment.reversalOf && <Pill className="bg-danger-50 text-danger-700">Reversal</Pill>}
                    {payment.method && <span className="text-sm text-foreground-600">{payment.method}</span>}
                </div>
                <p className="mt-1 break-words text-xs text-foreground-500">
                    {formatDate(payment.occurredOn)}
                    {payment.actorEmail ? ` · ${payment.actorEmail}` : ""}
                </p>
                {payment.note && <p className="mt-1 break-words text-xs text-foreground-600">{payment.note}</p>}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
                <span
                    className={cx(
                        "whitespace-nowrap text-sm font-semibold tabular-nums",
                        isNegative && "text-danger-600",
                    )}
                >
                    {PricingUtils.formatMoney(Number(payment.amount), payment.currency)}
                </span>
                {canReverse && (
                    <HintTooltip hint="Owner only: cancel this movement with a mirror row; the history keeps both.">
                        <Button size="sm" variant="danger-ghost" onPress={onReverse}>
                            Reverse
                        </Button>
                    </HintTooltip>
                )}
            </div>
        </li>
    );
}

export function ChargesLedger({ charges }: Readonly<{ charges: api.OrderChargeResponseDto[] }>) {
    if (charges.length === 0) {
        return <p className="text-sm text-foreground-500">Nothing billed yet.</p>;
    }

    return (
        <ul className="space-y-3">
            {charges.map((charge) => (
                <ChargeRow key={charge.id} charge={charge} />
            ))}
        </ul>
    );
}

export function PaymentsLedger({
    payments,
    isOwner,
    onReverse,
}: Readonly<{
    payments: api.OrderPaymentResponseDto[];
    isOwner: boolean;
    onReverse: (payment: api.OrderPaymentResponseDto) => void;
}>) {
    // A row already negated by another row cannot be reversed again.
    const reversedIds = useMemo(
        () => new Set(payments.map((payment) => payment.reversalOf).filter(Boolean)),
        [payments],
    );

    if (payments.length === 0) {
        return <p className="text-sm text-foreground-500">No money recorded yet.</p>;
    }

    return (
        <ul className="space-y-3">
            {payments.map((payment) => (
                <PaymentRow
                    key={payment.id}
                    payment={payment}
                    canReverse={isOwner && !payment.reversalOf && !reversedIds.has(payment.id)}
                    onReverse={() => onReverse(payment)}
                />
            ))}
        </ul>
    );
}
