import { Radio, RadioGroup } from "@heroui/react";
import AppModal from "../ui/AppModal";
import Button from "../ui/Button";
import { SelectionProps } from "./orderBoardTypes";
import { useState } from "react";
import { useFailedOrder } from "@/hooks/useFailedOrder";
import OrderReasonFields from "./OrderReasonFields";
import { isCustomerMessageValid, isInternalReasonValid, toClientMessage } from "./orderReasonRules";

type FailureKind = "RETRYABLE" | "NON_RETRYABLE";

function FailedOrder({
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
    const [failureKind, setFailureKind] = useState<FailureKind | null>(null);
    const { makeFailedAsync, isPending } = useFailedOrder();

    // Internal reason and failure kind are mandatory; the customer message is optional but must be valid if given.
    const canFail =
        isInternalReasonValid(internalReason) && isCustomerMessageValid(customerMessage) && failureKind !== null;

    async function failedOrderHandler() {
        if (!canFail) return;
        const results = await makeFailedAsync({
            selectedItems,
            internalMessage: internalReason,
            clientMessage: toClientMessage(customerMessage),
            failureKind,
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
            title="Mark order as failed"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="danger" isDisabled={!canFail} onPress={failedOrderHandler} isLoading={isPending}>
                        Failed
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
                    internalPlaceholder="Why is this order being failed?"
                />

                <RadioGroup
                    label="Failure kind"
                    size="sm"
                    value={failureKind ?? ""}
                    onValueChange={(value) => setFailureKind(value as FailureKind)}
                    isRequired
                    classNames={{ label: "input-field-label", wrapper: "gap-3" }}
                >
                    <Radio
                        value="RETRYABLE"
                        classNames={{ description: "pl-4", label: "pl-4" }}
                        description="Step can be repeated — press Resume to return the order back."
                    >
                        Retryable
                    </Radio>
                    <Radio
                        value="NON_RETRYABLE"
                        classNames={{ description: "pl-4", label: "pl-4" }}
                        description="Failed order cannot be resumed."
                    >
                        Non-retryable
                    </Radio>
                </RadioGroup>
            </div>
        </AppModal>
    );
}

export default FailedOrder;
