import { useState } from "react";
import { Input, Select, SelectItem, Textarea } from "@heroui/react";
import AppDatePicker from "@/components/ui/AppDatePicker";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import type * as api from "@/api/shared/schema";
import type { MoneyActionInput } from "@/hooks/useOrderMoneyActions";
import { toIsoDate } from "@/util/DateTimeUtils";
import { isValidAmount } from "./moneyLabels";

export type MovementKind = "recordPayment" | "receiveDeposit" | "returnDeposit" | "withholdDeposit";

const MOVEMENT_COPY: Record<
    MovementKind,
    { title: string; amountLabel: string; hasMethod: boolean; noteRequired: boolean; notePlaceholder: string }
> = {
    recordPayment: {
        title: "Record payment",
        amountLabel: "Amount received",
        hasMethod: true,
        noteRequired: false,
        notePlaceholder: "Optional",
    },
    receiveDeposit: {
        title: "Receive deposit",
        amountLabel: "Deposit received",
        hasMethod: true,
        noteRequired: false,
        notePlaceholder: "Optional",
    },
    returnDeposit: {
        title: "Return deposit",
        amountLabel: "Deposit returned",
        hasMethod: true,
        noteRequired: false,
        notePlaceholder: "Optional",
    },
    withholdDeposit: {
        title: "Withhold deposit",
        amountLabel: "Amount withheld",
        hasMethod: false,
        noteRequired: true,
        notePlaceholder: "What damage the withheld money compensates",
    },
};

const inputClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

/**
 * One modal for every money movement an admin records: the four kinds differ
 * only in wording, whether a method makes sense, and whether the note is
 * mandatory. Status windows and amount caps stay the backend's call — a refusal
 * comes back in its own words and the modal stays open for a fix.
 */
function MoneyMovementModal({
    kind,
    orderNumber,
    currency,
    suggestedAmount = "",
    onClose,
    performMoneyActionAsync,
    isPending,
}: Readonly<{
    kind: MovementKind;
    orderNumber: api.OrderNumber;
    currency: string;
    /** What the movement would be in the ideal case — prefilled so the common path is one click. */
    suggestedAmount?: string;
    onClose: () => void;
    performMoneyActionAsync: (input: MoneyActionInput) => Promise<unknown>;
    isPending: boolean;
}>) {
    const [amount, setAmount] = useState(suggestedAmount);
    const [method, setMethod] = useState<api.PaymentMethodEnum>("CASH");
    const [note, setNote] = useState("");
    // Money is almost always recorded the day it moved, so today is the default; backdating stays one click away.
    const [occurredOn, setOccurredOn] = useState(toIsoDate(new Date()));

    const copy = MOVEMENT_COPY[kind];
    const canSubmit = isValidAmount(amount) && (!copy.noteRequired || note.trim().length > 0);

    function toActionInput(): MoneyActionInput {
        const shared = {
            orderNumber,
            amount,
            ...(occurredOn ? { occurredOn } : {}),
        };

        if (kind === "withholdDeposit") {
            return { action: kind, body: { ...shared, note: note.trim() } };
        }
        return { action: kind, body: { ...shared, method, ...(note.trim() ? { note: note.trim() } : {}) } };
    }

    async function submit() {
        if (!canSubmit) return;
        try {
            await performMoneyActionAsync(toActionInput());
            onClose();
        } catch {
            // The snackbar already carries the backend's refusal; the modal stays open for a fix.
        }
    }

    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="sm"
            title={copy.title}
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button isDisabled={!canSubmit} onPress={submit} isLoading={isPending}>
                        {copy.title}
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <Input
                    label={`${copy.amountLabel} (${currency})`}
                    labelPlacement="outside"
                    placeholder="0"
                    inputMode="numeric"
                    value={amount}
                    onValueChange={setAmount}
                    isRequired
                    // Only complain once something invalid has been typed, not on an empty field.
                    isInvalid={amount.length > 0 && !isValidAmount(amount)}
                    errorMessage="A whole positive number"
                    classNames={inputClassNames}
                />

                {copy.hasMethod && (
                    <Select
                        label="Method"
                        labelPlacement="outside"
                        selectedKeys={[method]}
                        onSelectionChange={(keys) => {
                            const selected = Array.from(keys)[0];
                            if (selected === "CASH" || selected === "CARD") setMethod(selected);
                        }}
                        disallowEmptySelection
                    >
                        <SelectItem key="CASH">Cash</SelectItem>
                        <SelectItem key="CARD">Card</SelectItem>
                    </Select>
                )}

                <AppDatePicker
                    label="Date"
                    description="When the money actually moved."
                    value={occurredOn}
                    onChange={setOccurredOn}
                    disallowFuture
                />

                <Textarea
                    label="Note"
                    labelPlacement="outside"
                    placeholder={copy.notePlaceholder}
                    value={note}
                    onValueChange={setNote}
                    maxLength={500}
                    minRows={2}
                    isRequired={copy.noteRequired}
                    classNames={inputClassNames}
                />
            </div>
        </AppModal>
    );
}

export default MoneyMovementModal;
