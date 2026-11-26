/** Limits from the hold/fail request DTOs: anything outside them is rejected with 400. */
export const MESSAGE_MIN_LENGTH = 3;
export const MESSAGE_MAX_LENGTH = 500;

/** The internal note is mandatory — an action with no stated reason is not auditable. */
export function isInternalReasonValid(reason: string) {
    return reason.trim().length >= MESSAGE_MIN_LENGTH;
}

/** The customer message is optional, but once written it has to meet the same minimum. */
export function isCustomerMessageValid(message: string) {
    const length = message.trim().length;
    return length === 0 || length >= MESSAGE_MIN_LENGTH;
}

/** Omits an empty customer message entirely: the API rejects an empty string. */
export function toClientMessage(message: string) {
    return message.trim().length === 0 ? undefined : message;
}
