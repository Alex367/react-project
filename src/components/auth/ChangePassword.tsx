type PasswordFormValues = Record<string, string>;

import { useForm } from "react-hook-form";
import { useClientChangePassword } from "@/hooks/useClientChangePassword";
import ChangePasswordButton from "./ChangePasswordButton";
import ChangePasswordRow from "./ChangePasswordRow";
import AppModal from "@/components/ui/AppModal";

function ChangePassword({ onClose }: Readonly<{ onClose: () => void }>) {
    const { register, handleSubmit, watch } = useForm({ mode: "onSubmit" });

    const { clientChangePassword, isPending } = useClientChangePassword(onClose);

    const onSubmit = async (data: PasswordFormValues) => {
        const { currentPassword, password, confirmationPassword } = data;
        if (!currentPassword || !password || !confirmationPassword) return;
        clientChangePassword({ currentPassword, newPassword: password, confirmationPassword });
    };

    const fields = [
        { name: "currentPassword", label: "Current Password" },
        { name: "password", label: "New Password" },
        { name: "confirmationPassword", label: "Confirm New Password" },
    ];

    return (
        <AppModal isOpen onClose={onClose} size="sm" title="Change Password">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <div>
                    {fields.map((field) => (
                        <ChangePasswordRow key={field.name} field={field} register={register} watch={watch} />
                    ))}
                    <ChangePasswordButton isPending={isPending} />
                </div>
            </form>
        </AppModal>
    );
}

export default ChangePassword;
