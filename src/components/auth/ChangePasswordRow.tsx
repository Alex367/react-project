import type { UseFormRegister, UseFormWatch } from "react-hook-form";
import { Input } from "@heroui/react";
import ShowPasswordButton from "./ShowPasswordButton";
import { useState } from "react";
import PasswordRules from "./PasswordRules";

function ChangePasswordRow({
    field,
    register,
    watch,
}: Readonly<{
    field: { name: string; label: string; placeholder?: string };
    register: UseFormRegister<Record<string, string>>;
    watch: UseFormWatch<Record<string, string>>;
}>) {
    const [isVisible, setIsVisible] = useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);

    return (
        <div className="mb-10">
            <div className="relative mb-4">
                <Input
                    {...register(field.name, {
                        required: true,
                        ...(field.name === "password"
                            ? {
                                  minLength: 8,
                                  maxLength: 100,
                                  validate: {
                                      hasUppercase: (value) => /[A-Z]/.test(value),
                                      hasLowercase: (value) => /[a-z]/.test(value),
                                      hasDigit: (value) => /\d/.test(value),
                                      hasSpecial: (value) => /[^A-Za-z0-9]/.test(value),
                                      noWhitespace: (value) => !/\s/.test(value),
                                  },
                              }
                            : {}),
                    })}
                    label={field.label}
                    placeholder="••••••••"
                    labelPlacement="outside"
                    type={isVisible ? "text" : "password"}
                    classNames={{
                        label: "input-field-label",
                        input: "input-field",
                        inputWrapper: "input-field-wrapper",
                    }}
                />
                <ShowPasswordButton toggleVisibility={toggleVisibility} isVisible={isVisible} />
            </div>
            {field.name === "password" && <PasswordRules watch={watch} />}
        </div>
    );
}

export default ChangePasswordRow;
