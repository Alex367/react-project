import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientChangePassword } from "@/service/ClientService";
import { enqueueSnackbar } from "notistack";

export function useClientChangePassword(onClose?: () => void) {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({
            currentPassword,
            newPassword,
            confirmationPassword,
        }: Parameters<typeof clientChangePassword>[0]) => {
            return clientChangePassword({ currentPassword, newPassword, confirmationPassword });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["user"],
            });
            onClose?.();
            enqueueSnackbar("Password changed successfully", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to change password", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        clientChangePassword: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
