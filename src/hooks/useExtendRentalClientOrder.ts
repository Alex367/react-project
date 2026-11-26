import { useMutation, useQueryClient } from "@tanstack/react-query";
import { extendRentalClientOrder } from "@/service/ClientService";
import { enqueueSnackbar } from "notistack";

export function useExtendRentalClientOrder() {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: ({ orderNumber, extraDays }: Parameters<typeof extendRentalClientOrder>[0]) => {
            return extendRentalClientOrder({ orderNumber, extraDays });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["clientOrderInfo"],
            });
            enqueueSnackbar("Order period extended", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to extend order period", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        extendRentalClientOrder: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
