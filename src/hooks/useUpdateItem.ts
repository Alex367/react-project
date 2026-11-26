import { useMutation } from "@tanstack/react-query";
import { updateEntireItem } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useUpdateItem() {
    const mutation = useMutation({
        mutationFn: ({
            name,
            description,
            category,
            deliveryTariff,
            pricings,
        }: Parameters<typeof updateEntireItem>[0]) => {
            return updateEntireItem({ name, description, category, deliveryTariff, pricings });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to update an item", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        updateItem: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
