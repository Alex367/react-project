/** Shape of the contacts form managed by react-hook-form. */
export interface ContactsFormValues {
    whatsapp: { phone: string };
    telegramChannel: { username: string };
    telegramSupport: { username: string };
    instagram: { username: string };
}

/**
 * Channels the form renders, in order.
 */
export const CONTACT_PLATFORMS = [
    "whatsapp",
    "telegramChannel",
    "telegramSupport",
    "instagram",
] as const satisfies readonly (keyof ContactsFormValues)[];
