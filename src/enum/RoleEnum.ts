// Values are kept in a separate object so Object.keys/values never pick up the helper methods.
const values = {
    CLIENT: "Client",
    OWNER: "Owner",
    ADMIN: "Admin",
    COURIER: "Courier",
    SYSTEM: "System",
} as const;

export type Role = (typeof values)[keyof typeof values];

const RoleEnum = Object.freeze({
    ...values,

    fromString(value: string): Role {
        const cleanedValue = value.trim().toLowerCase();
        const match = Object.values(values).find((role) => role.toLowerCase() === cleanedValue);
        if (match) return match;
        throw new Error(`Unknown role: ${value}`);
    },

    getKeysLowerCase(): string[] {
        return Object.keys(values).map((key) => key.toLowerCase());
    },

    getValues(): Role[] {
        return Object.values(values);
    },
});

export default RoleEnum;
