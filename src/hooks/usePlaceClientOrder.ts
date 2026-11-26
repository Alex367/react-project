import { useMutation } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { createClientOrder } from "@/service/ClientService";

export function usePlaceClientOrder() {
    const mutation = useMutation({
        mutationFn: ({
            startDate,
            endDate,
            latlng,
            paymentMethod,
            deliveryInfo,
            items,
        }: Parameters<typeof createClientOrder>[0]) => {
            return createClientOrder({ startDate, endDate, latlng, paymentMethod, deliveryInfo, items });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to create an order", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        placeClientOrder: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
