import { routes } from "@/config/routes";
import type * as api from "@/api/shared/schema";
import type { SelectedOrder, SelectionProps } from "./orderBoardTypes";
import { TbArrowBigRightFilled } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { Checkbox } from "@heroui/react";
import Button from "@/components/ui/Button";
import { HiArrowNarrowRight } from "react-icons/hi";
import { formatDate } from "@/util/DateTimeUtils";
import PricingUtils from "@/util/PricingUtils";
import { cx } from "@/components/ui/cx";

function OrderCard({
    order,
    selectedItems,
    setSelectedItems,
}: Readonly<
    SelectionProps & {
        order: api.OrderResponseDto;
    }
>) {
    const totalCost = Number(order?.priceInfo?.totalCost || 0);
    const navigate = useNavigate();

    const isChecked = selectedItems.some((item: SelectedOrder) => item.orderId === order.orderNumber);
    const isOnHold = order.processingState === "ON_HOLD";
    const isOnFailed = order.processingState === "FAILED";

    function cardHandler() {
        navigate(routes.employeeAdminOrderDetail({ orderNumber: order.orderNumber }));
    }

    function checkboxHandler() {
        setSelectedItems((prev: SelectedOrder[]): SelectedOrder[] => {
            const exists = prev.some((item: SelectedOrder) => item.orderId === order.orderNumber);
            if (exists) {
                return prev.filter((item: SelectedOrder) => item.orderId !== order.orderNumber);
            }
            return [
                ...prev,
                {
                    orderId: order.orderNumber,
                    orderCategory: order.status,
                    orderProcessingState: order.processingState,
                    orderVersion: order.version ?? 0,
                    failureKind: order.failureKind ?? "RETRYABLE",
                },
            ];
        });
    }

    return (
        <div
            className={cx(
                "rounded-medium border border-divider bg-content1 shadow-small transition-all hover:border-default-300 hover:shadow-medium",
                isOnHold && "border-l-4 border-l-warning-500 hover:border-l-warning-500",
                isOnFailed && "border-l-4 border-l-danger-500 hover:border-l-danger-500",
            )}
        >
            <div className="flex items-center justify-between px-3 pt-3 pb-2">
                <span className="text-sm font-semibold text-foreground tracking-tight">#{order.orderNumber}</span>
                <Checkbox isSelected={isChecked} onValueChange={checkboxHandler} size="md" />
            </div>
            <div className="px-3 pb-3 space-y-3">
                {/* The number alone cannot tell one card from another; the client's name can. */}
                <p className="truncate text-sm font-medium text-foreground-600">{order.clientName}</p>
                <div className="flex items-center gap-1.5 text-xs text-foreground-500">
                    <span className="text-foreground">{formatDate(order.startDate)}</span>
                    <TbArrowBigRightFilled className="w-3 h-3 flex-shrink-0 opacity-40" />
                    <span className="text-foreground">{formatDate(order.endDate)}</span>
                </div>
                <div className="text-base font-bold tabular-nums text-foreground">
                    {PricingUtils.formatMoney(totalCost, order?.priceInfo?.currency || "")}
                </div>
            </div>

            {isOnHold && (
                <div className="px-3 pb-3">
                    <div className="flex items-center gap-2">
                        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-warning-500" />
                        <span className="text-xs font-semibold uppercase tracking-wide text-warning-700">On hold</span>
                    </div>
                    {order.processingReason && (
                        <p className="mt-1 pl-4 text-xs text-foreground-500 break-words">{order.processingReason}</p>
                    )}
                </div>
            )}

            {isOnFailed && (
                <div className="px-3 pb-3">
                    <div className="flex items-center justify-start gap-2">
                        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-danger-500" />
                        <span className="text-xs font-semibold uppercase tracking-wide text-danger-700">Failed</span>
                        {order.failureKind && (
                            <span
                                className={cx(
                                    "rounded-full px-2 py-0.5 text-xs font-medium",
                                    order.failureKind === "NON_RETRYABLE"
                                        ? "bg-danger-50 text-danger-700"
                                        : "bg-default-100 text-foreground-600",
                                )}
                            >
                                {order.failureKind === "NON_RETRYABLE" ? "Non-retryable" : "Retryable"}
                            </span>
                        )}
                    </div>
                    {order.processingReason && (
                        <p className="mt-1 pl-4 text-xs text-foreground-500 break-words">{order.processingReason}</p>
                    )}
                </div>
            )}

            <div className="border-t border-divider px-3 py-2">
                <Button
                    onPress={cardHandler}
                    variant="ghost"
                    isDisabled={selectedItems.length !== 0}
                    className="-ml-2 px-2 text-xs transition-colors hover:text-foreground"
                >
                    <span className="flex items-center gap-1">
                        View details <HiArrowNarrowRight />
                    </span>
                </Button>
            </div>
        </div>
    );
}

export default OrderCard;
