// Values are kept in a separate object so Object.keys/values never pick up the helper methods.
const values = {
    IDR: "IDR",
    USD: "USD",
    EUR: "EUR",
} as const;

export type Currency = (typeof values)[keyof typeof values];

const CurrencyEnum = Object.freeze({
    ...values,

    fromString(value: string): Currency {
        const cleanedValue = value.trim().toLowerCase();
        const match = Object.values(values).find((currency) => currency.toLowerCase() === cleanedValue);
        if (match) return match;
        throw new Error(`Unknown currency: ${value}`);
    },

    getKeysLowerCase(): string[] {
        return Object.keys(values).map((key) => key.toLowerCase());
    },

    getValues(): Currency[] {
        return Object.values(values);
    },
});

export default CurrencyEnum;
