import { useState } from "react";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import { useHoldOrder } from "@/hooks/useHoldOrder";
import { SelectionProps } from "./orderBoardTypes";
import OrderReasonFields from "./OrderReasonFields";
import { isCustomerMessageValid, isInternalReasonValid, toClientMessage } from "./orderReasonRules";

function PauseOrder({
    onClose,
    selectedItems,
    setSelectedItems,
}: Readonly<
    SelectionProps & {
        onClose: () => void;
    }
>) {
    const [internalReason, setInternalReason] = useState("");
    const [customerMessage, setCustomerMessage] = useState("");

    const { makeHoldAsync, isPending } = useHoldOrder();

    const canPause = isInternalReasonValid(internalReason) && isCustomerMessageValid(customerMessage);

    async function pauseOrderHandler() {
        if (!canPause) return;
        const results = await makeHoldAsync({
            selectedItems,
            internalMessage: internalReason,
            clientMessage: toClientMessage(customerMessage),
        });

        const failedCount = results.filter((item) => item.status === "rejected").length;

        if (failedCount === 0) {
            setSelectedItems([]);
            onClose();
        }
    }

    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="sm"
            title="Pause order"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="warning" isDisabled={!canPause} onPress={pauseOrderHandler} isLoading={isPending}>
                        Pause order
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <OrderReasonFields
                    internalReason={internalReason}
                    onInternalReasonChange={setInternalReason}
                    customerMessage={customerMessage}
                    onCustomerMessageChange={setCustomerMessage}
                    internalPlaceholder="Why is this order being paused?"
                />
            </div>
        </AppModal>
    );
}

export default PauseOrder;
