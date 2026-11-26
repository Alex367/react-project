import type { ReactNode } from "react";
import { IoLocationOutline } from "react-icons/io5";
import type * as api from "@/api/shared/schema";
import AppButton from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import SectionLabel from "@/components/ui/SectionLabel";
import { cx } from "@/components/ui/cx";
import CommonUtils from "@/util/CommonUtils";
import { formatDate } from "@/util/DateTimeUtils";
import StatusColorUtils from "@/util/StatusColorUtils";
import AdminOrderClientInfo from "./AdminOrderClientInfo";

function ProcessingStateTag({ order }: Readonly<{ order: api.OrderResponseDto }>) {
    const isOnHold = order.processingState === "ON_HOLD";
    const isFailed = order.processingState === "FAILED";

    if (!isOnHold && !isFailed) return null;

    return (
        <span
            className={cx(
                "inline-flex items-center gap-2 rounded-full px-2.5 py-1",
                isOnHold ? "bg-warning-50" : "bg-danger-50",
            )}
        >
            <span
                aria-hidden
                className={cx("h-2 w-2 shrink-0 rounded-full", isOnHold ? "bg-warning-500" : "bg-danger-500")}
            />
            <span
                className={cx(
                    "text-xs font-semibold uppercase tracking-wide",
                    isOnHold ? "text-warning-700" : "text-danger-700",
                )}
            >
                {isOnHold ? "On hold" : "Failed"}
            </span>
            {isFailed && order.failureKind && (
                <span className="text-xs font-medium text-danger-700/80">
                    {order.failureKind === "NON_RETRYABLE" ? "Non-retryable" : "Retryable"}
                </span>
            )}
        </span>
    );
}

function Fact({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
    return (
        <div>
            <SectionLabel as="dt" className="mb-1">
                {label}
            </SectionLabel>
            <dd className="text-sm font-semibold tabular-nums text-foreground">{children}</dd>
        </div>
    );
}

/** The reference facts an admin looks up while working the order: its state, who, when, how and where it is delivered. */
function AdminOrderInfo({ order }: Readonly<{ order: api.OrderResponseDto }>) {
    return (
        <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Details</h2>

            <section className="mt-4">
                <SectionLabel as="h3" className="mb-2">
                    Status
                </SectionLabel>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={StatusColorUtils.getOrderStatusTone(order.status)} dot className="capitalize">
                        {CommonUtils.getStandardizedOrderStatus(order.status)}
                    </Badge>
                    <ProcessingStateTag order={order} />
                </div>
            </section>

            <div className="mt-4">
                <AdminOrderClientInfo clientId={order.clientId} />
            </div>

            <dl className="mt-4 space-y-4 border-t border-divider pt-4">
                <Fact label="Rental period">
                    {formatDate(order.startDate)} — {formatDate(order.endDate)}
                </Fact>
                {order.maxExtensionEndDate && (
                    <Fact label="Max extension date">{formatDate(order.maxExtensionEndDate)}</Fact>
                )}
                <Fact label="Delivery">
                    {order.priceInfo?.deliveryTariff ?? "—"}
                    {order.deliveryInfo?.priorityDelivery ? " · Priority" : ""}
                </Fact>
                <Fact label="Payment method">{order.priceInfo?.paymentMethod ?? "—"}</Fact>
            </dl>

            {order.latlng && (
                <AppButton
                    as="a"
                    href={`https://www.google.com/maps?q=${order.latlng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    className="mt-5 w-full"
                    startContent={<IoLocationOutline aria-hidden className="h-4 w-4" />}
                >
                    View Location on Google Maps
                </AppButton>
            )}
        </Card>
    );
}

export default AdminOrderInfo;
