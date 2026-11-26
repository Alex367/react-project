import type { RegisterOptions } from "react-hook-form";

export interface RegistrationFormValues {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: string;
}

/** Declarative description of one field rendered by RegistrationField. */
export interface RegistrationFieldSpec {
    name: keyof RegistrationFormValues;
    label: string;
    placeholder?: string;
    type?: string;
    autoComplete?: string;
    options?: { key: string; label: string }[];
    rules?: RegisterOptions<RegistrationFormValues, keyof RegistrationFormValues>;
}
