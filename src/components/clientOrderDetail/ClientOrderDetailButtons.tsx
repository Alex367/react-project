import type { OrderExtensionProps } from "./orderTypes";
import Button from "@/components/ui/Button";
import CardActions from "@/components/ui/CardActions";
import Properties from "@/config/properties";
import { ORDER_STATUS } from "@/util/GlobalVariables";
import { useOrderCancellation } from "@/hooks/useOrderCancellation";
import { useState } from "react";
import ModalWindowCancel from "../modalWindow/ModalWindowCancel";
import ClientOrderExtend from "./ClientOrderExtend";

const EXTENDABLE_STATUSES: Set<string> = new Set([ORDER_STATUS.PLACED, ORDER_STATUS.DELIVERING, ORDER_STATUS.ACTIVE]);

function ClientOrderDetailButtons({
    status,
    orderNumber,
    orderStartDate,
    orderEndDate,
    maxExtensionEndDate,
}: Omit<OrderExtensionProps, "onClose"> & { status: string }) {
    const { cancelOrder, isPending } = useOrderCancellation();
    const [toCancel, setToCancel] = useState(false);
    const [toExtendOrder, setToExtendOrder] = useState(false);

    function canCancelOrder() {
        const formattedStatus = status?.toUpperCase() || "";
        if (formattedStatus === ORDER_STATUS.PLACED) {
            const now = new Date();
            const startDateValue = new Date(orderStartDate);
            const hoursUntilStart = (startDateValue.getTime() - now.getTime()) / (1000 * 60 * 60);

            return hoursUntilStart > Properties.business.reservation.orderLockHours;
        }
        return false;
    }

    function cancelOrderHandler() {
        cancelOrder({ orderNumber });
    }

    const formattedStatus = status?.toUpperCase() || "";
    const canExtend = EXTENDABLE_STATUSES.has(formattedStatus);
    const canCancel = canCancelOrder();

    // Nothing to offer on this order, so the card ends with its content rather
    // than an empty rule.
    if (!canExtend && !canCancel) return null;

    return (
        <>
            <CardActions className="mt-6">
                {canExtend && (
                    <Button
                        variant="secondary"
                        size="sm"
                        onPress={() => {
                            setToExtendOrder(true);
                        }}
                    >
                        Extend Period
                    </Button>
                )}
                {canCancel && (
                    <Button
                        variant="danger-soft"
                        size="sm"
                        isDisabled={isPending}
                        onPress={() => {
                            setToCancel(true);
                        }}
                    >
                        Cancel Order
                    </Button>
                )}
            </CardActions>
            {toCancel && (
                <ModalWindowCancel
                    onClose={() => setToCancel((prev) => !prev)}
                    title={`${orderNumber}`}
                    description={`Are you sure to cancel the order ?`}
                    note={`Order "${orderNumber}" will be
                        cancelled permanently.`}
                    cancelHandler={cancelOrderHandler}
                    textMainButton={`Cancel the order`}
                />
            )}
            {toExtendOrder && (
                <ClientOrderExtend
                    onClose={() => setToExtendOrder((prev) => !prev)}
                    orderStartDate={orderStartDate}
                    orderEndDate={orderEndDate}
                    maxExtensionEndDate={maxExtensionEndDate}
                    orderNumber={orderNumber}
                />
            )}
        </>
    );
}

export default ClientOrderDetailButtons;
