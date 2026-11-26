// Values are kept in a separate object so Object.keys/values never pick up the helper methods.
const values = {
    ENTERTAINMENT: "ENTERTAINMENT",
    WORKSPACE: "WORKSPACE",
    KITCHEN: "KITCHEN",
    HOUSEHOLD: "HOUSEHOLD",
    CLIMATE: "CLIMATE",
    FITNESS: "FITNESS",
} as const;

export type ItemCategory = (typeof values)[keyof typeof values];

const ItemCategoryEnum = Object.freeze({
    ...values,

    fromString(value: string): ItemCategory {
        const cleanedValue = value.trim().toLowerCase();
        const match = Object.values(values).find((category) => category.toLowerCase() === cleanedValue);
        if (match) return match;
        throw new Error(`Unknown category: ${value}`);
    },

    getKeysLowerCase(): string[] {
        return Object.keys(values).map((key) => key.toLowerCase());
    },

    getValues(): ItemCategory[] {
        return Object.values(values);
    },

    getKeyFromValue(value: string | null | undefined): string | null {
        if (!value) return null;
        const entry = Object.entries(values).find(([, val]) => val === value);
        return entry ? entry[0] : null;
    },
});

export default ItemCategoryEnum;
