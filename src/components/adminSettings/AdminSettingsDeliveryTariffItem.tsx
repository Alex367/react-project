import { useState } from "react";
import { Input, Select, SelectItem } from "@heroui/react";
import { TbPackage, TbPackages, TbTruckLoading } from "react-icons/tb";
import { AiOutlineDelete } from "react-icons/ai";
import Button from "@/components/ui/Button";
import SectionLabel from "@/components/ui/SectionLabel";

export const CURRENCY_OPTIONS = ["IDR", "USD", "EUR", "CZK"] as const;

const TARIFF_META: Record<string, { label: string; icon: typeof TbPackage; accent: string; hint: string }> = {
    SMALL: {
        label: "Small",
        icon: TbPackage,
        accent: "text-success-600 bg-success-50",
        hint: "Compact parcels",
    },
    MEDIUM: {
        label: "Medium",
        icon: TbPackages,
        accent: "text-warning-600 bg-warning-50",
        hint: "Standard parcels",
    },
    LARGE: {
        label: "Large",
        icon: TbTruckLoading,
        accent: "text-danger-600 bg-danger-50",
        hint: "Oversized parcels",
    },
};

interface AdminSettingsDeliveryTariffItemProps {
    deliveryTariff: string;
    currency?: string | null;
    price?: string | null;
    isSaving?: boolean;
    isDeleting?: boolean;
    onSave?: (values: { deliveryTariff: string; currency: string; price: string }) => void;
    onDelete?: (deliveryTariff: string, currency: string) => void;
}

function AdminSettingsDeliveryTariffItem({
    deliveryTariff,
    currency,
    price,
    isSaving = false,
    isDeleting = false,
    onSave,
    onDelete,
}: Readonly<AdminSettingsDeliveryTariffItemProps>) {
    const [currencyValue, setCurrencyValue] = useState(currency ?? "");
    const [priceValue, setPriceValue] = useState(price ?? "");

    const meta = TARIFF_META[deliveryTariff] || {
        label: deliveryTariff,
        icon: TbPackage,
        accent: "text-foreground-600 bg-content2",
        hint: "Delivery tariff",
    };
    const Icon = meta.icon;

    const isPriceInvalid = priceValue.trim() !== "" && !/^\d+(\.\d{1,2})?$/.test(priceValue.trim());
    const isDirty = currencyValue !== (currency ?? "") || priceValue !== (price ?? "");
    const canSave = !!currencyValue && priceValue.trim() !== "" && !isPriceInvalid && isDirty && !isSaving;

    return (
        <div className="rounded-large border border-divider bg-content1 p-5 transition-all duration-200 hover:border-default-300 hover:shadow-small">
            <div className="flex items-center gap-3 mb-2 pb-4 border-b border-divider">
                <div className={`flex items-center justify-center w-9 h-9 rounded-medium ${meta.accent}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div className="flex flex-col items-start gap-1">
                    <SectionLabel as="h4" className="text-foreground">
                        {meta.label}
                    </SectionLabel>
                    <p className="text-xs uppercase tracking-wider text-foreground-400">{meta.hint}</p>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                <Select
                    label="Currency"
                    labelPlacement="outside"
                    placeholder="Select currency"
                    variant="bordered"
                    selectedKeys={currencyValue ? [currencyValue] : []}
                    onSelectionChange={(keys) => setCurrencyValue((Array.from(keys)[0] as string) ?? "")}
                    classNames={{
                        label: "input-field-label",
                        trigger: "input-field-wrapper",
                        value: "input-field",
                    }}
                >
                    {CURRENCY_OPTIONS.map((code) => (
                        <SelectItem key={code}>{code}</SelectItem>
                    ))}
                </Select>

                <Input
                    autoComplete="off"
                    label="Price"
                    labelPlacement="outside"
                    placeholder="Price"
                    type="text"
                    inputMode="decimal"
                    variant="bordered"
                    value={priceValue}
                    onValueChange={setPriceValue}
                    isInvalid={isPriceInvalid}
                    errorMessage={isPriceInvalid ? "Enter a valid amount" : undefined}
                    classNames={{
                        label: `input-field-label ${isPriceInvalid ? "!text-danger" : ""}`,
                        input: "input-field",
                        inputWrapper: "input-field-wrapper",
                    }}
                />

                <div className="flex items-center gap-3 pt-4 mt-1 border-t border-divider">
                    <Button
                        type="button"
                        className="flex-1"
                        isDisabled={!canSave}
                        isLoading={isSaving}
                        onPress={() =>
                            onSave?.({
                                deliveryTariff,
                                currency: currencyValue,
                                price: priceValue.trim(),
                            })
                        }
                    >
                        Save
                    </Button>
                    <Button
                        type="button"
                        variant="danger-soft"
                        isLoading={isDeleting}
                        isDisabled={currency === "" && price === ""}
                        onPress={() => onDelete?.(deliveryTariff, currencyValue)}
                        startContent={!isDeleting ? <AiOutlineDelete className="w-4 h-4" /> : null}
                    >
                        Delete
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default AdminSettingsDeliveryTariffItem;
