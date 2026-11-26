import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchManyOrderStatuses } from "@/service/EmployeeService";
import { enqueueSnackbar } from "notistack";

export function usePatchOrderStatus() {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: ({ selectedItems, nextStatus, reasonText }: Parameters<typeof patchManyOrderStatuses>[0]) => {
            return patchManyOrderStatuses({ selectedItems, nextStatus, reasonText });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["addOrders"],
            });
            enqueueSnackbar("Status changed successfully", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to change status", { variant: "error", autoHideDuration: 1500 });
        },
    });

    return {
        adminChangeStatus: mutation.mutate,
        adminChangeStatusAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
