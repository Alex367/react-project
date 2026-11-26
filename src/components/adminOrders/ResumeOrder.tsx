import { useState } from "react";
import AppModal from "../ui/AppModal";
import Button from "../ui/Button";
import { SelectionProps } from "./orderBoardTypes";
import { Textarea } from "@heroui/react";
import { useResumeOrder } from "@/hooks/useResumeOrder";
import { isInternalReasonValid } from "./orderReasonRules";

const MESSAGE_MIN_LENGTH = 3;
const MESSAGE_MAX_LENGTH = 500;

const textareaClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

function ResumeOrder({
    onClose,
    selectedItems,
    setSelectedItems,
}: Readonly<
    SelectionProps & {
        onClose: () => void;
    }
>) {
    const [resumeNote, setResumeNote] = useState("");
    const { makeResumeAsync, isPending } = useResumeOrder();

    const canResume = isInternalReasonValid(resumeNote);

    async function resumeOrderHandler() {
        if (!canResume) return;
        const results = await makeResumeAsync({
            selectedItems,
            reason: resumeNote,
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
            title="Resume order"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="success"
                        isDisabled={!canResume}
                        onPress={resumeOrderHandler}
                        isLoading={isPending}
                    >
                        Resume
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <Textarea
                    size="sm"
                    label="Reason"
                    labelPlacement="outside"
                    placeholder="Describe resume..."
                    description="Only for FAILED with Retryable status"
                    value={resumeNote}
                    onValueChange={setResumeNote}
                    maxLength={MESSAGE_MAX_LENGTH}
                    minRows={3}
                    isRequired
                    isInvalid={!canResume}
                    errorMessage={`Reason should be within ${MESSAGE_MIN_LENGTH} and ${MESSAGE_MAX_LENGTH} characters`}
                    classNames={textareaClassNames}
                />
            </div>
        </AppModal>
    );
}

export default ResumeOrder;
