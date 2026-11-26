import { useMutation } from "@tanstack/react-query";
import { deleteEntireItem } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useDeleteItem() {
    const mutation = useMutation({
        mutationFn: ({ name }: Parameters<typeof deleteEntireItem>[0]) => {
            return deleteEntireItem({ name });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to delete an item", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        deleteItem: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
