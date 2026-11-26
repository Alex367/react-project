import { useMutation, useQueryClient } from "@tanstack/react-query";
import { itemInstanceToggle } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useItemInstanceToggle() {
    const itemDetailsData = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({ serialNumber }: Parameters<typeof itemInstanceToggle>[0]) => {
            return itemInstanceToggle({ serialNumber });
        },
        onSuccess: async () => {
            await itemDetailsData.invalidateQueries({
                queryKey: ["itemInfo"],
            });

            enqueueSnackbar("Changed instance state", {
                variant: "success",
                autoHideDuration: 1000,
            });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to toggle item instance", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        toggleInstance: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
