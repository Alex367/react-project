import type { OrderWithExtension } from "./orderTypes";
import { formatDate } from "@/util/DateTimeUtils";
import ClientOrderDetailButtons from "./ClientOrderDetailButtons";
import Card from "@/components/ui/Card";
import SectionLabel from "@/components/ui/SectionLabel";
import PricingUtils from "@/util/PricingUtils";
import { cx } from "@/components/ui/cx";

function ClientOrderDetails({ order }: Readonly<{ order: OrderWithExtension }>) {
    const totalCost = Number(order?.priceInfo?.totalCost || 0);

    const fields = [
        { label: "Start Date", value: formatDate(order.startDate) },
        { label: "End Date", value: formatDate(order.endDate) },
        { label: "Priority Delivery", value: order.deliveryInfo?.priorityDelivery ? "Yes" : "No" },
        { label: "Payment Method", value: order.priceInfo?.paymentMethod ?? "—", lowercase: true },
        {
            label: "Total Cost",
            value: PricingUtils.formatMoney(totalCost, order?.priceInfo?.currency || ""),
        },
    ];

    return (
        <Card className="flex flex-col p-6 sm:p-8">
            <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">Rental Details</h2>

            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3 sm:gap-y-5 lg:grid-cols-5">
                {fields.map((field, index) => {
                    const trailing = index === fields.length - 1 && "lg:text-right";

                    return (
                        <div key={field.label} className="flex min-w-0 items-baseline justify-between gap-3 sm:block">
                            <SectionLabel as="dt" className={cx("whitespace-nowrap sm:mb-2", trailing)}>
                                {field.label}
                            </SectionLabel>
                            <dd
                                className={cx(
                                    "min-w-0 break-words text-right text-sm font-medium text-foreground-600",
                                    "sm:text-left",
                                    trailing,
                                    field.lowercase && "lowercase first-letter:uppercase",
                                )}
                            >
                                {field.value}
                            </dd>
                        </div>
                    );
                })}
            </dl>

            {order.status?.toUpperCase() !== "CANCELLED" && (
                <ClientOrderDetailButtons
                    status={order.status}
                    orderNumber={order.orderNumber}
                    orderStartDate={order.startDate}
                    orderEndDate={order.endDate}
                    maxExtensionEndDate={order.maxExtensionEndDate ?? order.endDate}
                />
            )}
        </Card>
    );
}

export default ClientOrderDetails;
