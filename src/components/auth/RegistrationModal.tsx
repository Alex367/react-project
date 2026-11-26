import type { RoleMode } from "@/context/AuthContext";
import type { RegistrationFieldSpec, RegistrationFormValues } from "./authFormTypes";
import { useForm } from "react-hook-form";
import { useCreateAccount } from "@/hooks/useCreateAccount";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import RegistrationField from "./RegistrationField";
import { formatTimeLeft } from "@/util/GlobalFunctions";

function RegistrationModal({
    onClose,
    onSwitchToLogin,
    roleMode = "CLIENT",
}: Readonly<{
    onClose: () => void;
    onSwitchToLogin: () => void;
    roleMode?: RoleMode;
}>) {
    const {
        register,
        handleSubmit,
        control,
        watch,
        formState: { errors },
    } = useForm({
        mode: "onChange",
        shouldFocusError: true,
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            phoneNumber: "",
            password: "",
            role: "",
        },
    });

    const { createAccount, isPending: isLoading, isRateLimited, registrationSecondsLeft } = useCreateAccount(roleMode);

    const onSubmit = async (data: RegistrationFormValues) => {
        // The button is hidden while rate limited, but the form can still be
        // submitted with the Enter key.
        if (isRateLimited) return;

        const { firstName, lastName, email, phoneNumber, password, role } = data;

        if (!firstName || !lastName || !email || !phoneNumber || !password) return;
        if (roleMode === "EMPLOYEE" && !role) return;

        createAccount(
            {
                firstName,
                lastName,
                email,
                phoneNumber,
                password,
                // role is only sent for employees; the client endpoint ignores it.
                ...(roleMode === "EMPLOYEE" ? { role } : {}),
            } as Parameters<typeof createAccount>[0],
            {
                onSuccess: () => {
                    onSwitchToLogin?.();
                },
            },
        );
    };

    const fields: RegistrationFieldSpec[] = [
        { name: "firstName", label: "First Name", type: "text" },
        { name: "lastName", label: "Last Name", type: "text" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "phoneNumber", label: "Phone Number", type: "text" },
        { name: "password", label: "Password", type: "password" },
        ...(roleMode === "EMPLOYEE"
            ? ([
                  {
                      name: "role" as const,
                      label: "Role",
                      type: "select",
                      options: [
                          { key: "ADMIN", label: "ADMIN" },
                          { key: "COURIER", label: "COURIER" },
                      ],
                  },
              ] as RegistrationFieldSpec[])
            : []),
    ];

    return (
        <AppModal isOpen onClose={onClose} size="2xl" title="Create Account">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-x-5">
                    {fields.map((field) => (
                        <RegistrationField
                            key={field.name}
                            field={field}
                            register={register}
                            control={control}
                            errors={errors}
                            watch={watch}
                        />
                    ))}
                </div>

                <div className="mt-6 flex flex-col gap-2">
                    {isRateLimited ? (
                        <p className="w-full text-center text-sm font-medium text-warning-700">
                            Too many registration attempts, try again in{" "}
                            <span className="font-semibold tabular-nums">
                                {formatTimeLeft(registrationSecondsLeft)}
                            </span>
                        </p>
                    ) : (
                        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
                            {isLoading ? "Creating..." : "Create Account"}
                        </Button>
                    )}

                    <Button variant="ghost" size="sm" onPress={onSwitchToLogin} className="w-full">
                        Already have an account?
                    </Button>
                </div>
            </form>
        </AppModal>
    );
}

export default RegistrationModal;
