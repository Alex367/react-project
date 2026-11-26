import { useMutation } from "@tanstack/react-query";
import { createPreReserveItems } from "@/service/ClientService";
import { enqueueSnackbar } from "notistack";

export function usePreReserveItem() {
    const mutation = useMutation({
        mutationFn: ({ startDate, endDate, items }: Parameters<typeof createPreReserveItems>[0]) => {
            return createPreReserveItems({ startDate, endDate, items });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to pre-reserve item", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        preReserveItem: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
