import { useMutation } from "@tanstack/react-query";
import { deleteTariff } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useDeleteDeliveryTariff() {
    const mutation = useMutation({
        mutationFn: async ({ deliveryTariff, currency }: Parameters<typeof deleteTariff>[0]) => {
            const result = await deleteTariff({ deliveryTariff, currency });

            if (result.httpStatus !== 200) {
                throw new Error(result.message || "Tariff deletion failed.");
            }
            return result;
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to delete an tariff", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        deleteDeliveryTariff: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
