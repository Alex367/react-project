import { useMutation } from "@tanstack/react-query";
import { clearPreReservation } from "@/service/ClientService";
import { enqueueSnackbar } from "notistack";

export function useClearPreReservation() {
    const mutation = useMutation({
        mutationFn: () => {
            return clearPreReservation();
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to clear pre-reservation", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        clearPreReservation: mutation.mutate,
        clearPreReservationAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
