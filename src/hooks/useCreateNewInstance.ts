import { useMutation } from "@tanstack/react-query";
import { createNewInstance } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useCreateNewInstance() {
    const mutation = useMutation({
        mutationFn: ({ name, serialNumber }: Parameters<typeof createNewInstance>[0]) => {
            return createNewInstance({ name, serialNumber });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to create an instance", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        adminCreateNewInstance: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
