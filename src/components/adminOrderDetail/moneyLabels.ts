import type * as api from "@/api/shared/schema";

/** Human wording for the ledger row kinds; the enum names stay an API detail. */
export const PAYMENT_KIND_LABELS: Record<api.OrderPaymentKindEnum, string> = {
    PAYMENT_RECEIVED: "Payment",
    DEPOSIT_RECEIVED: "Deposit received",
    DEPOSIT_RETURNED: "Deposit returned",
    DEPOSIT_WITHHELD: "Deposit withheld",
};

export const CHARGE_KIND_LABELS: Record<api.OrderChargeKindEnum, string> = {
    RENTAL: "Rental",
    EXTENSION: "Extension",
    DEPOSIT: "Deposit",
    DELIVERY: "Delivery",
    INSTALLATION: "Installation",
};

/** A whole number of minor units — the only amount shape the money endpoints accept. */
export function isValidAmount(value: string): boolean {
    return /^\d+$/.test(value) && Number(value) > 0;
}

/** A correction may take money out of a bucket, so the sign is allowed; zero records nothing. */
export function isValidSignedAmount(value: string): boolean {
    return /^-?\d+$/.test(value) && Number(value) !== 0;
}
