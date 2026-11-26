import { Spinner } from "@heroui/react";
import { Link } from "react-router-dom";
import { TbAlertTriangle } from "react-icons/tb";
import type * as api from "@/api/shared/schema";
import BackLink from "@/components/backbutton/BackLink";
import Badge from "@/components/ui/Badge";
import SectionLabel from "@/components/ui/SectionLabel";
import ErrorFallback from "@/components/itemDetail/ErrorFallback";
import { routes } from "@/config/routes";
import { useUnpaidOrders } from "@/hooks/useUnpaidOrders";
import { formatDate } from "@/util/DateTimeUtils";
import PricingUtils from "@/util/PricingUtils";
import StatusColorUtils from "@/util/StatusColorUtils";

function UnpaidOrderRow({ order }: Readonly<{ order: api.UnpaidOrderResponseDto }>) {
    return (
        <div
            className="group relative cursor-pointer rounded-large border border-divider bg-content1 p-4 shadow-small
            transition-all hover:border-default-300 hover:shadow-medium sm:p-5"
        >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
                <div className="space-y-1">
                    <SectionLabel>Order</SectionLabel>
                    <h3 className="text-sm font-medium text-foreground">
                        <Link
                            to={routes.employeeAdminOrderDetail({ orderNumber: order.orderNumber })}
                            aria-label={`Open order ${order.orderNumber}`}
                            className="after:absolute after:inset-0 after:z-10"
                        >
                            {order.orderNumber}
                        </Link>
                    </h3>
                    <Badge tone={StatusColorUtils.getOrderStatusTone(order.status)} dot className="capitalize">
                        {order.status.toLowerCase()}
                    </Badge>
                </div>
                <div className="space-y-1">
                    <SectionLabel>Client</SectionLabel>
                    <p className="text-sm font-medium text-foreground-600">{order.clientName}</p>
                </div>
                <div className="space-y-1">
                    <SectionLabel>Rental</SectionLabel>
                    <p className="text-sm font-medium tabular-nums text-foreground-600">
                        {formatDate(order.startDate)} — {formatDate(order.endDate)}
                    </p>
                </div>
                <div className="space-y-1">
                    <SectionLabel>Charged / Paid</SectionLabel>
                    <p className="text-sm font-medium tabular-nums text-foreground-600">
                        {PricingUtils.formatMoney(Number(order.charged), order.currency)} /{" "}
                        {PricingUtils.formatMoney(Number(order.paid), order.currency)}
                    </p>
                </div>
                <div className="space-y-1 sm:text-right">
                    <SectionLabel>Due</SectionLabel>
                    <p className="text-base font-bold tabular-nums text-warning-600">
                        {PricingUtils.formatMoney(Number(order.due), order.currency)}
                    </p>
                </div>
            </div>
        </div>
    );
}

/** Delivered orders the business is still owed money for — oldest rental first, as the backend lists them. */
function AdminUnpaidOrdersPage() {
    const { unpaidOrdersData, isPending, isError, refetch } = useUnpaidOrders();

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-6 flex items-center gap-3">
                <BackLink to={routes.employeeAdminOrders()} label="Orders Management" />
                <h1 className="text-2xl font-semibold tracking-tight">Unpaid Orders</h1>
            </div>

            {isPending && (
                <div className="flex justify-center py-16">
                    <Spinner color="primary" size="lg" aria-label="Loading" />
                </div>
            )}

            {!isPending && (isError || !unpaidOrdersData) && (
                <div className="py-8">
                    <ErrorFallback
                        description={"We couldn't load the unpaid orders"}
                        navigateToText={"Try again"}
                        onRetry={() => refetch()}
                    >
                        <TbAlertTriangle className="h-10 w-10 text-foreground-400" />
                    </ErrorFallback>
                </div>
            )}

            {!isPending &&
                unpaidOrdersData &&
                (unpaidOrdersData.orders.length > 0 ? (
                    <div className="space-y-3">
                        {unpaidOrdersData.orders.map((order) => (
                            <UnpaidOrderRow key={order.orderNumber} order={order} />
                        ))}
                    </div>
                ) : (
                    <p className="py-16 text-center text-sm text-foreground-500">
                        Nothing due — every delivered order is paid.
                    </p>
                ))}
        </div>
    );
}

export default AdminUnpaidOrdersPage;
