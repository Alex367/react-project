import { Textarea } from "@heroui/react";
import {
    MESSAGE_MAX_LENGTH,
    MESSAGE_MIN_LENGTH,
    isCustomerMessageValid,
    isInternalReasonValid,
} from "./orderReasonRules";

const textareaClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

/**
 * The reason pair every order action asks for: a mandatory internal note and an
 * optional message to the customer. Only the internal prompt differs between the
 * actions, so it is the one piece the caller supplies.
 */
function OrderReasonFields({
    internalReason,
    onInternalReasonChange,
    customerMessage,
    onCustomerMessageChange,
    internalPlaceholder,
}: Readonly<{
    internalReason: string;
    onInternalReasonChange: (value: string) => void;
    customerMessage: string;
    onCustomerMessageChange: (value: string) => void;
    internalPlaceholder: string;
}>) {
    return (
        <>
            <Textarea
                label="Internal reason"
                labelPlacement="outside"
                placeholder={internalPlaceholder}
                description="Staff only — recorded in the order history, never shown to the customer."
                value={internalReason}
                onValueChange={onInternalReasonChange}
                maxLength={MESSAGE_MAX_LENGTH}
                minRows={3}
                isRequired
                // Only complain once something too short has been typed, not on an empty field.
                isInvalid={internalReason.trim().length > 0 && !isInternalReasonValid(internalReason)}
                errorMessage={`At least ${MESSAGE_MIN_LENGTH} characters`}
                classNames={textareaClassNames}
            />

            <Textarea
                label="Message to customer"
                labelPlacement="outside"
                placeholder="Optional"
                description="Sent in the notification email. Leave empty to notify without a reason."
                value={customerMessage}
                onValueChange={onCustomerMessageChange}
                maxLength={MESSAGE_MAX_LENGTH}
                minRows={3}
                isInvalid={!isCustomerMessageValid(customerMessage)}
                errorMessage={`At least ${MESSAGE_MIN_LENGTH} characters, or leave it empty`}
                classNames={textareaClassNames}
            />
        </>
    );
}

export default OrderReasonFields;
