import { useState } from "react";
import { Input } from "@heroui/react";
import type * as api from "@/api/shared/schema";
import AppDatePicker from "@/components/ui/AppDatePicker";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import type { OwnerFinanceActionInput } from "@/hooks/useOwnerFinanceActions";
import { BUSINESS_CURRENCY } from "./financeFormat";

/** A whole number, zero included: the server takes a free unit, it just has no ROI. */
function isValidCost(value: string) {
    return /^\d+$/.test(value);
}

const inputClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

/**
 * Sets what a unit cost to buy. The server overwrites both the cost and the
 * purchase date, so the form starts from the saved ones — leaving the date
 * untouched keeps it, clearing it clears it.
 */
function UnitCostModal({
    unit,
    onClose,
    performActionAsync,
    isPending,
}: Readonly<{
    unit: api.FinanceUnitDto;
    onClose: () => void;
    performActionAsync: (input: OwnerFinanceActionInput) => Promise<unknown>;
    isPending: boolean;
}>) {
    const [purchaseCost, setPurchaseCost] = useState(unit.purchaseCost ?? "");
    const [purchasedAt, setPurchasedAt] = useState(unit.purchasedAt ?? "");

    const canSubmit = isValidCost(purchaseCost);

    async function submit() {
        if (!canSubmit) return;
        try {
            await performActionAsync({
                action: "setUnitCost",
                body: {
                    serialNumber: unit.serialNumber,
                    purchaseCost,
                    ...(purchasedAt ? { purchasedAt } : {}),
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
            title="Purchase cost"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button isDisabled={!canSubmit} onPress={submit} isLoading={isPending}>
                        Save
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <p className="text-sm text-foreground-600">
                    {unit.itemName} · <span className="font-mono">{unit.serialNumber}</span>
                </p>

                <Input
                    label={`Purchase cost (${BUSINESS_CURRENCY})`}
                    labelPlacement="outside"
                    placeholder="0"
                    inputMode="numeric"
                    value={purchaseCost}
                    onValueChange={setPurchaseCost}
                    isRequired
                    isInvalid={purchaseCost.length > 0 && !isValidCost(purchaseCost)}
                    errorMessage="A whole number"
                    classNames={inputClassNames}
                />

                <AppDatePicker
                    label="Purchased on"
                    description="Optional. With a date, the cost also shows as units bought in that period."
                    value={purchasedAt}
                    onChange={setPurchasedAt}
                    disallowFuture
                />
            </div>
        </AppModal>
    );
}

export default UnitCostModal;
