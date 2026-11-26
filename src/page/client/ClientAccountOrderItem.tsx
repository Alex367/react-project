import type * as api from "@/api/shared/schema";
import StatusColorUtils from "@/util/StatusColorUtils";
import Carousel from "./Carousel";
import { TbArrowBigRightFilled } from "react-icons/tb";
import { formatDate } from "@/util/DateTimeUtils";
import { Link } from "react-router-dom";
import { routes } from "@/config/routes";
import Badge from "@/components/ui/Badge";
import SectionLabel from "@/components/ui/SectionLabel";
import PricingUtils from "@/util/PricingUtils";

function ClientAccountOrderItem({ order }: Readonly<{ order: api.OrderResponseDto }>) {
    const totalCost = Number(order?.priceInfo?.totalCost || 0);
    // A cancelled or failed order has released its items, so the list may be absent.
    const orderItems = order.orderItems ?? [];

    return (
        <div
            className="group relative cursor-pointer overflow-hidden rounded-large border border-divider bg-content1
            shadow-small transition-all hover:border-default-300 hover:shadow-medium"
        >
            <div className="flex flex-col sm:flex-row">
                <div className="relative h-44 w-full overflow-hidden bg-content2 sm:h-auto sm:min-h-44 sm:w-56 sm:shrink-0">
                    {orderItems.length > 0 && (
                        <div className="h-full w-full sm:absolute sm:inset-0">
                            <Carousel orderItems={orderItems} />
                        </div>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                            <SectionLabel>Order</SectionLabel>
                            <h3 className="text-base font-medium text-foreground">
                                <Link
                                    to={routes.clientOrder({ name: order.orderNumber })}
                                    aria-label={`Open order ${order.orderNumber}`}
                                    className="after:absolute after:inset-0 after:z-10"
                                >
                                    {order.orderNumber}
                                </Link>
                            </h3>
                        </div>
                        <Badge tone={StatusColorUtils.getOrderStatusTone(order.status)} dot className="capitalize">
                            {order.status.toLowerCase()}
                        </Badge>
                    </div>

                    {/* Column count follows the card's real width; a viewport breakpoint can't see the sidebar squeeze. */}
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                        <div className="space-y-1">
                            <SectionLabel>Duration</SectionLabel>
                            <div className="flex flex-row flex-wrap items-center gap-2">
                                <span className="text-base font-medium tabular-nums text-foreground-600">
                                    {formatDate(order.startDate)}
                                </span>
                                <TbArrowBigRightFilled className="shrink-0 text-default-300" />
                                <span className="text-base font-medium tabular-nums text-foreground-600">
                                    {formatDate(order.endDate)}
                                </span>
                            </div>
                        </div>
                        <div className="space-y-1 sm:text-right">
                            <SectionLabel>Total Amount</SectionLabel>
                            <p className="text-base font-semibold tabular-nums text-foreground">
                                {PricingUtils.formatMoney(totalCost, order?.priceInfo?.currency || "")}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ClientAccountOrderItem;
