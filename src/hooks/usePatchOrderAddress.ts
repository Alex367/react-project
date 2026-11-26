import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchOrderAddress } from "@/service/ClientService";
import { enqueueSnackbar } from "notistack";

export function usePatchOrderAddress() {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: ({ orderNumber, latlng }: Parameters<typeof patchOrderAddress>[0]) => {
            return patchOrderAddress({ orderNumber, latlng });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["clientOrderInfo"],
            });
            enqueueSnackbar("Address changed successfully", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to change address", { variant: "error", autoHideDuration: 1500 });
        },
    });

    return {
        clientChangeOrderAddress: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
