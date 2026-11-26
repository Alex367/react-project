import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientOrderCancellation } from "@/service/ClientService";
import { enqueueSnackbar } from "notistack";

export function useOrderCancellation() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({ orderNumber }: Parameters<typeof clientOrderCancellation>[0]) => {
            return clientOrderCancellation({ orderNumber });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["clientOrders"],
            });
            await queryClient.invalidateQueries({
                queryKey: ["clientOrderInfo"],
            });

            enqueueSnackbar("Order was cancelled", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to cancel order", { variant: "error", autoHideDuration: 1500 });
        },
    });

    return {
        cancelOrder: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
