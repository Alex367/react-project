import type { Control, FieldErrors, RegisterOptions, UseFormRegister, UseFormWatch } from "react-hook-form";
import { Controller } from "react-hook-form";
import type { RegistrationFieldSpec, RegistrationFormValues } from "./authFormTypes";
import { Input } from "@heroui/react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import ShowPasswordButton from "./ShowPasswordButton";
import { useState } from "react";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import PasswordRules from "./PasswordRules";
import { RiArrowDropDownLine } from "react-icons/ri";

function buildRegisterOptions(
    field: RegistrationFieldSpec,
): RegisterOptions<RegistrationFormValues, keyof RegistrationFormValues> {
    return {
        required: true,
        ...(field.name === "email"
            ? {
                  pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@.]+$/,
                      message: "",
                  },
              }
            : {}),
        ...(field.name === "password"
            ? {
                  minLength: 8,
                  maxLength: 100,
                  validate: {
                      hasUppercase: (value: string) => /[A-Z]/.test(value),
                      hasLowercase: (value: string) => /[a-z]/.test(value),
                      hasDigit: (value: string) => /\d/.test(value),
                      hasSpecial: (value: string) => /[^A-Za-z0-9]/.test(value),
                      noWhitespace: (value: string) => !/\s/.test(value),
                  },
              }
            : {}),
    };
}

function PhoneNumberField({ control }: Readonly<{ control: Control<RegistrationFormValues> }>) {
    return (
        <Controller
            name="phoneNumber"
            control={control}
            rules={{
                required: true,
                validate: (value: string) => {
                    if (!value) return false;

                    try {
                        const phoneNumber = parsePhoneNumberFromString(value);
                        return phoneNumber?.isValid() ?? false;
                    } catch {
                        return false;
                    }
                },
            }}
            render={({ field: phoneField, fieldState }) => (
                <div>
                    <label
                        className={`input-field-label input-field-label--required ${fieldState.invalid && "!text-danger"}`}
                        htmlFor="phone"
                    >
                        Phone Number
                    </label>
                    <PhoneInput
                        country={"cz"}
                        value={phoneField.value?.replace(/^\+/, "") || ""}
                        onChange={(value: string) => {
                            const normalized = value ? `+${value.replace(/^\+/, "")}` : "";
                            phoneField.onChange(normalized);
                        }}
                        onBlur={phoneField.onBlur}
                        placeholder="Phone Number"
                        containerClass={"phone-input-field-container"}
                        inputClass={"phone-input-field-input"}
                        buttonClass={"phone-input-field-button"}
                        dropdownClass={"phone-input-field-dropdown"}
                        inputProps={{
                            id: "phone",
                            name: "phone",
                            autoComplete: "off",
                            ref: phoneField.ref,
                        }}
                    />
                </div>
            )}
        />
    );
}

function RoleSelectField({
    field,
    control,
}: Readonly<{
    field: RegistrationFieldSpec;
    control: Control<RegistrationFormValues>;
}>) {
    return (
        <Controller
            name="role"
            control={control}
            rules={{ required: true }}
            render={({ field: selectField, fieldState }) => (
                <div>
                    <label
                        className={`input-field-label input-field-label--required ${fieldState.invalid && "!text-danger"}`}
                    >
                        {field.label}
                    </label>

                    <div className="relative">
                        <select
                            value={selectField.value || ""}
                            onChange={(e) => selectField.onChange(e.target.value)}
                            onBlur={selectField.onBlur}
                            className={`w-full h-12 rounded-medium border border-default-200 bg-transparent px-2 pr-10 text-base outline-none appearance-none focus:border-default-400 focus:ring-1 focus:ring-focus/30 ${
                                selectField.value ? "text-foreground" : "text-foreground-400"
                            }`}
                        >
                            <option value="" disabled>
                                Select {field.label}
                            </option>
                            {(field.options ?? []).map((option: { key: string; label: string }) => (
                                <option key={option.key} value={option.key} className="text-foreground">
                                    {option.label.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                                </option>
                            ))}
                        </select>

                        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-foreground-400">
                            <RiArrowDropDownLine className="w-6 h-6" />
                        </span>
                    </div>
                </div>
            )}
        />
    );
}

function RegistrationField({
    field,
    register,
    control,
    errors,
    watch,
}: Readonly<{
    field: RegistrationFieldSpec;
    register: UseFormRegister<RegistrationFormValues>;
    control: Control<RegistrationFormValues>;
    errors: FieldErrors<RegistrationFormValues>;
    watch: UseFormWatch<RegistrationFormValues>;
}>) {
    const [isVisible, setIsVisible] = useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);

    const inputInvalid = !!errors[field.name];

    if (field.name === "phoneNumber") {
        return <PhoneNumberField control={control} />;
    }

    if (field.type === "select") {
        return <RoleSelectField field={field} control={control} />;
    }

    let inputType = field.type;
    if (field.type === "password") {
        inputType = isVisible ? "text" : "password";
    }

    return (
        <div>
            <div className="relative">
                <Input
                    {...register(field.name, buildRegisterOptions(field))}
                    label={field.label}
                    labelPlacement="outside"
                    placeholder={field.type === "password" ? "••••••••" : field.label}
                    type={inputType}
                    classNames={{
                        label: `input-field-label input-field-label--required ${inputInvalid ? "!text-danger" : ""}`,
                        input: "input-field",
                        inputWrapper: "input-field-wrapper",
                    }}
                    autoComplete={field.name === "email" ? field.autoComplete : undefined}
                    isInvalid={false}
                />
                {field.name === "password" && (
                    <ShowPasswordButton toggleVisibility={toggleVisibility} isVisible={isVisible} />
                )}
            </div>
            {field.name === "password" && <PasswordRules watch={watch} />}
            {field.name === "email" && (
                <p className="mt-1 text-xs font-medium text-foreground-500">For example: neo@gmail.com</p>
            )}
        </div>
    );
}

export default RegistrationField;
