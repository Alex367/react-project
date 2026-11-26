import type * as api from "@/api/shared/schema";
import Properties from "@/config/properties";
import PricingUtils from "@/util/PricingUtils";

/** The reports carry no currency: every amount is in the business currency. */
export const BUSINESS_CURRENCY = Properties.location.currency as api.CurrencyEnum;

export function formatAmount(amount: string | number | bigint): string {
    return PricingUtils.formatMoney(Number(amount), BUSINESS_CURRENCY);
}

/** `WAREHOUSE_RENT` → `Warehouse rent`: the API's enum keys, readable. */
export function humanizeEnum(value: string): string {
    const words = value.toLowerCase().replaceAll("_", " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

export const DIMENSION_LABELS: Record<api.FinanceDimensionEnum, string> = {
    CATEGORY: "Category",
    ITEM: "Item",
    INSTANCE: "Unit",
    TIER: "Pricing tier",
    PAYMENT_METHOD: "Payment method",
};

/**
 * A breakdown row's label. Item names and serial numbers are shown as they are;
 * enum keys are made readable. OTHER collects what the dimension does not apply
 * to, which differs by dimension: the order's delivery for the item slices,
 * delivery and installation for tiers, and payments recorded without a method —
 * the owner's corrections — for payment methods.
 */
export function breakdownKeyLabel(dimension: api.FinanceDimensionEnum, key: string): string {
    if (key === "OTHER") {
        if (dimension === "PAYMENT_METHOD") return "No method (owner corrections)";
        if (dimension === "TIER") return "Delivery and installation";
        return "Delivery";
    }
    if (dimension === "ITEM" || dimension === "INSTANCE") return key;
    return humanizeEnum(key);
}
