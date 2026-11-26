import { useMutation } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { calculateRentalCost } from "@/service/ClientService";

export function useCalculateRentalCost() {
    const mutation = useMutation({
        mutationFn: ({ startDate, endDate, items }: Parameters<typeof calculateRentalCost>[0]) => {
            return calculateRentalCost({ startDate, endDate, items });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to calculate rental cost", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        clientCalculateRentalCost: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
