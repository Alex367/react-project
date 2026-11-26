import { useState } from "react";
import { Textarea } from "@heroui/react";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import type * as api from "@/api/shared/schema";
import type { MoneyActionInput } from "@/hooks/useOrderMoneyActions";
import PricingUtils from "@/util/PricingUtils";
import { PAYMENT_KIND_LABELS } from "./moneyLabels";

const inputClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

/**
 * Negates one money row in full. The ledger never edits or deletes, so this is
 * the only way to take a mistaken movement back — once, and with a reason.
 */
function MoneyReversalModal({
    payment,
    onClose,
    performMoneyActionAsync,
    isPending,
}: Readonly<{
    payment: api.OrderPaymentResponseDto;
    onClose: () => void;
    performMoneyActionAsync: (input: MoneyActionInput) => Promise<unknown>;
    isPending: boolean;
}>) {
    const [note, setNote] = useState("");

    const canSubmit = note.trim().length > 0;
    const amount = PricingUtils.formatMoney(Number(payment.amount), payment.currency);
    const rowLabel = `${PAYMENT_KIND_LABELS[payment.kind]} · ${amount}`;

    async function submit() {
        if (!canSubmit) return;
        try {
            await performMoneyActionAsync({ action: "reverse", body: { paymentId: payment.id, note: note.trim() } });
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
            title="Reverse money row"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="danger" isDisabled={!canSubmit} onPress={submit} isLoading={isPending}>
                        Reverse
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <p className="text-sm text-foreground-600">
                    A mirror row with the opposite amount will be appended for{" "}
                    <span className="font-semibold text-foreground">{rowLabel}</span>. The original stays in the
                    history, and a row can only be reversed once.
                </p>

                <Textarea
                    label="Reason"
                    labelPlacement="outside"
                    placeholder="Why this movement is wrong"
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

export default MoneyReversalModal;
