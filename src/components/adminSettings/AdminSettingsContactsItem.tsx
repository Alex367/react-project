import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { Controller } from "react-hook-form";
import type { ContactsFormValues } from "./contactsForm";
import { Input } from "@heroui/react";
import { cx } from "@/components/ui/cx";
import parsePhoneNumberFromString from "libphonenumber-js";
import PhoneInput from "react-phone-input-2";
import { FaInstagram, FaTelegramPlane, FaWhatsapp } from "react-icons/fa";
import { MdSupportAgent } from "react-icons/md";
import SectionLabel from "@/components/ui/SectionLabel";

const PLATFORM_META = {
    whatsapp: {
        label: "WhatsApp",
        icon: FaWhatsapp,
        accent: "text-success-700 bg-success-50",
    },
    telegramChannel: {
        label: "Telegram Channel",
        icon: FaTelegramPlane,
        accent: "text-info-700 bg-info-50",
    },
    telegramSupport: {
        label: "Telegram Support",
        icon: MdSupportAgent,
        accent: "text-info-700 bg-info-50",
    },
    instagram: {
        label: "Instagram",
        icon: FaInstagram,
        accent: "text-danger-700 bg-danger-50",
    },
};

type UsernamePlatform = "telegramChannel" | "telegramSupport" | "instagram";

interface AdminSettingsContactsItemProps {
    platform: keyof ContactsFormValues;
    register: UseFormRegister<ContactsFormValues>;
    control: Control<ContactsFormValues>;
    errors: FieldErrors<ContactsFormValues>;
}

function AdminSettingsContactsItem({ platform, register, control, errors }: Readonly<AdminSettingsContactsItemProps>) {
    const usernamePath = `${platform as UsernamePlatform}.username` as const;
    const usernameError = errors[platform as UsernamePlatform]?.username;
    const meta = PLATFORM_META[platform as keyof typeof PLATFORM_META] || {
        label: platform,
        icon: MdSupportAgent,
        accent: "text-foreground-500 bg-content2",
    };
    const Icon = meta.icon;

    return (
        <div className="rounded-medium border border-divider bg-content1 p-5 hover:border-divider hover:shadow-small transition-all duration-200">
            <div className="flex items-center gap-3 mb-2 pb-4 border-b border-divider">
                <div className={`flex items-center justify-center w-9 h-9 rounded-medium ${meta.accent}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div className="flex flex-col items-start gap-1">
                    <SectionLabel as="h4" className="text-foreground">
                        {meta.label}
                    </SectionLabel>
                    <p className="text-xs uppercase tracking-wider text-foreground-400">Public contact</p>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {platform === "whatsapp" ? (
                    <Controller
                        name="whatsapp.phone"
                        control={control}
                        rules={{
                            required: "Phone number is required",
                            validate: (value) => {
                                if (!value) return "Phone number is required";
                                try {
                                    const phoneNumber = parsePhoneNumberFromString(value);
                                    return (phoneNumber?.isValid() ?? false) || "Enter a valid phone number";
                                } catch {
                                    return "Enter a valid phone number";
                                }
                            },
                        }}
                        render={({ field: phoneField, fieldState }) => (
                            <div>
                                <label
                                    className={cx("input-field-label", fieldState.invalid && "!text-danger")}
                                    htmlFor="phone"
                                >
                                    Phone Number
                                </label>
                                <PhoneInput
                                    // Empty form starts on the merchant's country, not a foreign dial code.
                                    country={"id"}
                                    value={phoneField.value?.replace(/^\+/, "") || ""}
                                    onChange={(value) => {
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
                                {fieldState.error && (
                                    <p className="mt-1 text-xs text-danger">{fieldState.error.message}</p>
                                )}
                            </div>
                        )}
                    />
                ) : (
                    <Input
                        autoComplete="off"
                        label={"Username"}
                        labelPlacement="outside"
                        placeholder={"Username"}
                        type={"text"}
                        variant="bordered"
                        {...register(usernamePath, { required: "Username is required" })}
                        isInvalid={!!usernameError}
                        errorMessage={usernameError?.message}
                        classNames={{
                            label: cx("input-field-label", usernameError && "!text-danger"),
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                    />
                )}
            </div>
        </div>
    );
}

export default AdminSettingsContactsItem;
