import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateItemInstanceSerialNumber } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useUpdateInstanceSerialNumber() {
    const itemDetailsData = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({
            currentSerialNumber,
            newSerialNumber,
        }: Parameters<typeof updateItemInstanceSerialNumber>[0]) => {
            return updateItemInstanceSerialNumber({ currentSerialNumber, newSerialNumber });
        },
        onSuccess: async () => {
            await itemDetailsData.invalidateQueries({
                queryKey: ["itemInfo"],
            });

            await itemDetailsData.invalidateQueries({
                queryKey: ["intanceKPI"],
            });

            enqueueSnackbar("Changed serial number", {
                variant: "success",
                autoHideDuration: 1000,
            });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to change serial number", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        updateInstanceSerialNumber: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
