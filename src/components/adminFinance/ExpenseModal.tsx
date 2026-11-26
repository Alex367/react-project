import { useState } from "react";
import { Input, Select, SelectItem, Textarea } from "@heroui/react";
import type * as api from "@/api/shared/schema";
import AppDatePicker from "@/components/ui/AppDatePicker";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import { isValidAmount } from "@/components/adminOrderDetail/moneyLabels";
import type { OwnerFinanceActionInput } from "@/hooks/useOwnerFinanceActions";
import { toIsoDate } from "@/util/DateTimeUtils";
import { BUSINESS_CURRENCY, humanizeEnum } from "./financeFormat";
import { isAfterBusinessToday } from "./financePeriod";

const CATEGORIES: api.ExpenseCategoryEnum[] = [
    "WAREHOUSE_RENT",
    "SALARY",
    "REPAIR",
    "TRANSPORT",
    "MARKETING",
    "SUPPLIES",
    "OTHER",
];

const NO_UNIT = "none";

const inputClassNames = {
    label: "input-field-label",
    input: "input-field",
    inputWrapper: "input-field-wrapper",
};

/**
 * Records money spent. The server adds expenses up without converting
 * currencies, so the amount is always in the business currency and the form
 * offers no choice. A unit can be named, e.g. for a repair.
 */
function ExpenseModal({
    units,
    onClose,
    performActionAsync,
    isPending,
}: Readonly<{
    /** The fleet to pick a unit from; empty while it loads or if it failed. */
    units: api.FinanceUnitDto[];
    onClose: () => void;
    performActionAsync: (input: OwnerFinanceActionInput) => Promise<unknown>;
    isPending: boolean;
}>) {
    const [category, setCategory] = useState<api.ExpenseCategoryEnum>("OTHER");
    const [amount, setAmount] = useState("");
    // Expenses are usually entered the day they are paid; backdating stays one click away.
    const [occurredOn, setOccurredOn] = useState(toIsoDate(new Date()));
    const [description, setDescription] = useState("");
    const [serialNumber, setSerialNumber] = useState(NO_UNIT);

    const dateError = occurredOn && isAfterBusinessToday(occurredOn) ? "The date can't be in the future." : undefined;
    const canSubmit = isValidAmount(amount) && description.trim().length > 0 && !dateError;

    async function submit() {
        if (!canSubmit) return;
        try {
            await performActionAsync({
                action: "createExpense",
                body: {
                    category,
                    amount,
                    currency: BUSINESS_CURRENCY,
                    description: description.trim(),
                    ...(occurredOn ? { occurredOn } : {}),
                    ...(serialNumber === NO_UNIT ? {} : { serialNumber }),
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
            title="Add expense"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button isDisabled={!canSubmit} onPress={submit} isLoading={isPending}>
                        Add expense
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-6">
                <Select
                    label="Category"
                    labelPlacement="outside"
                    selectedKeys={[category]}
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0];
                        if (typeof selected === "string" && (CATEGORIES as string[]).includes(selected)) {
                            setCategory(selected as api.ExpenseCategoryEnum);
                        }
                    }}
                    disallowEmptySelection
                >
                    {CATEGORIES.map((value) => (
                        <SelectItem key={value}>{humanizeEnum(value)}</SelectItem>
                    ))}
                </Select>

                <Input
                    label={`Amount (${BUSINESS_CURRENCY})`}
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

                <AppDatePicker
                    label="Date"
                    description="When the money was spent."
                    value={occurredOn}
                    onChange={setOccurredOn}
                    disallowFuture
                    errorMessage={dateError}
                />

                <Textarea
                    label="Description"
                    labelPlacement="outside"
                    placeholder="What the money was spent on"
                    value={description}
                    onValueChange={setDescription}
                    maxLength={500}
                    minRows={2}
                    isRequired
                    classNames={inputClassNames}
                />

                <Select
                    label="Unit"
                    labelPlacement="outside"
                    description="Optional — for a repair or anything tied to one unit."
                    selectedKeys={[serialNumber]}
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0];
                        if (typeof selected === "string") setSerialNumber(selected);
                    }}
                    disallowEmptySelection
                >
                    {[
                        <SelectItem key={NO_UNIT}>No unit</SelectItem>,
                        ...units.map((unit) => (
                            <SelectItem key={unit.serialNumber}>{`${unit.itemName} · ${unit.serialNumber}`}</SelectItem>
                        )),
                    ]}
                </Select>
            </div>
        </AppModal>
    );
}

export default ExpenseModal;
