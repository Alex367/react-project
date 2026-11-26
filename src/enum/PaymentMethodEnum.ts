// Values are kept in a separate object so Object.keys/values never pick up the helper methods.
const values = {
    CASH: "CASH",
    CARD: "CARD",
} as const;

export type PaymentMethod = (typeof values)[keyof typeof values];

const displayText: Record<PaymentMethod, string> = {
    CASH: "Cash on delivery",
    CARD: "Card payment",
};

const PaymentMethodEnum = Object.freeze({
    ...values,

    fromString(value: string): PaymentMethod {
        const cleanedValue = value.trim().toUpperCase();
        const match = Object.values(values).find((method) => method === cleanedValue);
        if (match) return match;
        throw new Error(`Unknown payment method: ${value}`);
    },

    getKeysLowerCase(): string[] {
        return Object.keys(values).map((key) => key.toLowerCase());
    },

    getValues(): PaymentMethod[] {
        return Object.values(values);
    },

    getDisplayText(key: string): string {
        return displayText[key.toUpperCase() as PaymentMethod] ?? key;
    },
});

export default PaymentMethodEnum;
