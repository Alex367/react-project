import type * as api from "@/api/shared/schema";
import type { SelectionProps } from "./orderBoardTypes";
import { RadioGroup, Textarea } from "@heroui/react";
import { useState } from "react";
import { HiArrowNarrowRight } from "react-icons/hi";
import AvailableTarget from "./AvailableTarget";
import { usePatchOrderStatus } from "@/hooks/usePatchOrderStatus";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import { isInternalReasonValid } from "./orderReasonRules";

const MESSAGE_MIN_LENGTH = 3;
const MESSAGE_MAX_LENGTH = 500;

const textareaClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

function ChangeStatus({
    onClose,
    availableMoveTargets,
    category,
    selectedItems,
    setSelectedItems,
    isOnHold,
    isFailed,
}: Readonly<
    SelectionProps & {
        onClose: () => void;
        availableMoveTargets: string[];
        category: string;
        isOnHold: boolean;
        isFailed: boolean;
    }
>) {
    const [selectedTarget, setSelectedTarget] = useState(
        availableMoveTargets?.length === 1 ? availableMoveTargets[0] : null,
    );
    const [reasonText, setReasonText] = useState("");
    const { adminChangeStatusAsync, isPending } = usePatchOrderStatus();

    const targetLabel = availableMoveTargets?.length === 1 ? availableMoveTargets[0] : selectedTarget;

    const isCancelledValid = isInternalReasonValid(reasonText);

    async function changeStatusHandler() {
        if (!selectedTarget) return;
        const results = await adminChangeStatusAsync({
            selectedItems,
            nextStatus: selectedTarget as api.OrderStatusEnum,
            reasonText,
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
            title="Change Status"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onPress={changeStatusHandler}
                        isDisabled={
                            selectedTarget === "CANCELLED" ? !selectedTarget || !isCancelledValid : !selectedTarget
                        }
                        isLoading={isPending}
                    >
                        Change
                    </Button>
                </>
            }
        >
            <div className="mb-4 flex items-center gap-3">
                <span className="rounded-full bg-content2 px-3.5 py-1.5 text-sm font-medium text-foreground-600">
                    {category}
                </span>

                <HiArrowNarrowRight className="text-foreground-400" />

                {targetLabel || isOnHold || isFailed ? (
                    <span className="rounded-full bg-info-50 px-3.5 py-1.5 text-sm font-medium text-info-700">
                        {isOnHold || isFailed ? "CANCELLED" : targetLabel}
                    </span>
                ) : (
                    <span className="text-sm italic text-foreground-400">Select below</span>
                )}
            </div>
            <RadioGroup
                value={selectedTarget ?? ""}
                onValueChange={setSelectedTarget}
                classNames={{
                    wrapper: "gap-3",
                }}
            >
                {isOnHold || isFailed
                    ? ["CANCELLED"].map((target: string) => <AvailableTarget key={target} target={target} />)
                    : availableMoveTargets.map((target: string) => <AvailableTarget key={target} target={target} />)}
            </RadioGroup>
            {selectedTarget === "CANCELLED" && (
                <Textarea
                    label="Reason"
                    labelPlacement="outside"
                    placeholder="Why is this order being cancelled?"
                    description="Describe the reason."
                    value={reasonText}
                    onValueChange={setReasonText}
                    maxLength={MESSAGE_MAX_LENGTH}
                    minRows={3}
                    isRequired
                    isInvalid={!isCancelledValid}
                    errorMessage={`Reason should be within ${MESSAGE_MIN_LENGTH} and ${MESSAGE_MAX_LENGTH} characters`}
                    classNames={textareaClassNames}
                />
            )}
        </AppModal>
    );
}

export default ChangeStatus;
