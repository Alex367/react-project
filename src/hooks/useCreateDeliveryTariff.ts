import { useMutation } from "@tanstack/react-query";
import { createTariff } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useCreateDeliveryTariff() {
    const mutation = useMutation({
        mutationFn: async ({ deliveryTariff, currency, price }: Parameters<typeof createTariff>[0]) => {
            const result = await createTariff({ deliveryTariff, currency, price });

            if (result.httpStatus !== 201) {
                throw new Error(result.message || "Tariff creation failed.");
            }
            return result;
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to create an tariff", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        createDeliveryTariff: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
