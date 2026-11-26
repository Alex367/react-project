import { IoCheckmark } from "react-icons/io5";
import { cx } from "@/components/ui/cx";

function getStrength(validCount: number) {
    if (validCount === 0) return { label: "", bar: "bg-default-200" };
    if (validCount <= 2) return { label: "Weak", bar: "bg-danger-500" };
    if (validCount <= 4) return { label: "Fair", bar: "bg-warning-500" };
    return { label: "Strong", bar: "bg-success-600" };
}

function PasswordRules({ watch }: Readonly<{ watch: (name: string) => string }>) {
    const passwordValue = watch("password") || "";

    const passwordRules = [
        { label: "at least 8 characters", valid: passwordValue.length >= 8 },
        { label: "one uppercase letter", valid: /[A-Z]/.test(passwordValue) },
        { label: "one lowercase letter", valid: /[a-z]/.test(passwordValue) },
        { label: "at least one digit", valid: /\d/.test(passwordValue) },
        { label: "one special character", valid: /[^A-Za-z0-9]/.test(passwordValue) },
    ];

    const validCount = passwordRules.filter((r) => r.valid).length;

    const strength = getStrength(validCount);

    return (
        <div className="mt-2">
            <div className="flex flex-1 gap-1">
                {passwordRules.map((rule, i) => (
                    <div key={rule.label} className="h-1.5 flex-1 overflow-hidden rounded-full bg-default-200">
                        <div
                            className={cx(
                                "h-full rounded-full transition-all",
                                i < validCount ? "w-full" : "w-0",
                                strength.bar,
                            )}
                        />
                    </div>
                ))}
            </div>

            <p className="mt-2 text-xs font-medium text-foreground-500">
                Password must include:
                {strength.label && <span className="ml-1 text-foreground">{strength.label}</span>}
            </p>

            <ul className="mt-1.5 grid grid-cols-1 gap-x-3 gap-y-1.5 text-xs font-medium sm:grid-cols-2">
                {passwordRules.map((rule) => (
                    <li key={rule.label} className="flex items-center gap-2">
                        <span
                            className={cx(
                                "inline-flex h-4 w-4 items-center justify-center rounded-full leading-none",
                                rule.valid ? "bg-success-600 text-success-foreground" : "bg-default-200",
                            )}
                        >
                            {rule.valid && <IoCheckmark aria-hidden className="h-3 w-3" />}
                        </span>
                        <span
                            className={cx(
                                "leading-4 text-foreground-500 transition-colors",
                                rule.valid && "line-through",
                            )}
                        >
                            {rule.label}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default PasswordRules;
