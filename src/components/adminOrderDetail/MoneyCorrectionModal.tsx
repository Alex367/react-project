import { useState } from "react";
import { Input, Select, SelectItem, Textarea } from "@heroui/react";
import AppDatePicker from "@/components/ui/AppDatePicker";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import type * as api from "@/api/shared/schema";
import type { MoneyActionInput } from "@/hooks/useOrderMoneyActions";
import { toIsoDate } from "@/util/DateTimeUtils";
import { PAYMENT_KIND_LABELS, isValidSignedAmount } from "./moneyLabels";

const inputClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

const KIND_OPTIONS = Object.entries(PAYMENT_KIND_LABELS) as [api.OrderPaymentKindEnum, string][];

/**
 * The owner's escape hatch around the status windows and caps: a signed amount
 * on one of the money buckets. The backend still refuses to drive any bucket
 * below zero, and its wording is what the snackbar shows.
 */
function MoneyCorrectionModal({
    orderNumber,
    currency,
    onClose,
    performMoneyActionAsync,
    isPending,
}: Readonly<{
    orderNumber: api.OrderNumber;
    currency: string;
    onClose: () => void;
    performMoneyActionAsync: (input: MoneyActionInput) => Promise<unknown>;
    isPending: boolean;
}>) {
    const [kind, setKind] = useState<api.OrderPaymentKindEnum>("PAYMENT_RECEIVED");
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    // Corrections are usually about a mistake made today; backdating stays one click away.
    const [occurredOn, setOccurredOn] = useState(toIsoDate(new Date()));

    const canSubmit = isValidSignedAmount(amount) && note.trim().length > 0;

    async function submit() {
        if (!canSubmit) return;
        try {
            await performMoneyActionAsync({
                action: "correct",
                body: {
                    orderNumber,
                    kind,
                    amount,
                    note: note.trim(),
                    ...(occurredOn ? { occurredOn } : {}),
                },
            });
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
            title="Money correction"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="warning" isDisabled={!canSubmit} onPress={submit} isLoading={isPending}>
                        Record correction
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <Select
                    label="Money bucket"
                    labelPlacement="outside"
                    selectedKeys={[kind]}
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0];
                        if (typeof selected === "string" && selected in PAYMENT_KIND_LABELS) {
                            setKind(selected as api.OrderPaymentKindEnum);
                        }
                    }}
                    disallowEmptySelection
                >
                    {KIND_OPTIONS.map(([value, label]) => (
                        <SelectItem key={value}>{label}</SelectItem>
                    ))}
                </Select>

                <Input
                    label={`Amount (${currency})`}
                    labelPlacement="outside"
                    placeholder="e.g. -400000"
                    description="Positive adds to the bucket, negative takes out of it."
                    inputMode="numeric"
                    value={amount}
                    onValueChange={setAmount}
                    isRequired
                    isInvalid={amount.length > 0 && !isValidSignedAmount(amount)}
                    errorMessage="A whole non-zero number, minus sign allowed"
                    classNames={inputClassNames}
                />

                <AppDatePicker
                    label="Date"
                    description="When the corrected movement actually happened."
                    value={occurredOn}
                    onChange={setOccurredOn}
                    disallowFuture
                />

                <Textarea
                    label="Reason"
                    labelPlacement="outside"
                    placeholder="Why the recorded money was wrong"
                    value={note}
                    onValueChange={setNote}
                    maxLength={500}
                    minRows={2}
                    isRequired
                    classNames={inputClassNames}
                />
            </div>
        </AppModal>
    );
}

export default MoneyCorrectionModal;
