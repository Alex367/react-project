import { Textarea } from "@heroui/react";
import AppModal from "../ui/AppModal";
import Button from "../ui/Button";
import { useState } from "react";
import { useUndoTransition } from "@/hooks/useUndoTransition";
import { isInternalReasonValid } from "./orderReasonRules";

const MESSAGE_MIN_LENGTH = 3;
const MESSAGE_MAX_LENGTH = 500;

const textareaClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

function UndoOrder({
    onClose,
    orderNumber,
    expectedVersion,
}: Readonly<{
    onClose: () => void;
    orderNumber: string;
    expectedVersion: number | undefined;
}>) {
    const [internalReason, setInternalReason] = useState("");
    const { makeUndoTransition, isPending } = useUndoTransition();

    const canUndo = isInternalReasonValid(internalReason);

    function undoHandler() {
        if (!isInternalReasonValid) return;
        makeUndoTransition({ orderNumber, reason: internalReason, expectedVersion });
        onClose();
    }

    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="sm"
            title="Undo order status"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="purple" isDisabled={!canUndo} onPress={undoHandler} isLoading={isPending}>
                        Undo
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <Textarea
                    size="sm"
                    label="Reason"
                    labelPlacement="outside"
                    placeholder="Describe a reason for order undo..."
                    description="It will be recorded in the history as undo. No email is sent to the client."
                    value={internalReason}
                    onValueChange={setInternalReason}
                    maxLength={MESSAGE_MAX_LENGTH}
                    minRows={3}
                    isRequired
                    isInvalid={!canUndo}
                    errorMessage={`Reason should be within ${MESSAGE_MIN_LENGTH} and ${MESSAGE_MAX_LENGTH} characters`}
                    classNames={textareaClassNames}
                />
            </div>
        </AppModal>
    );
}

export default UndoOrder;
