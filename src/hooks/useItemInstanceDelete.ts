import { useMutation } from "@tanstack/react-query";
import { itemInstanceDelete } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useItemInstanceDelete() {
    const mutation = useMutation({
        mutationFn: ({ serialNumber }: Parameters<typeof itemInstanceDelete>[0]) => {
            return itemInstanceDelete({ serialNumber });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to delete instance", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        itemInstanceDelete: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
