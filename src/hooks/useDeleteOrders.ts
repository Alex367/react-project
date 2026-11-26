import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteManyOrders } from "@/service/EmployeeService";
import { enqueueSnackbar } from "notistack";

export function useDeleteOrders() {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: ({ selectedItems }: Parameters<typeof deleteManyOrders>[0]) => {
            return deleteManyOrders({ selectedItems });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["addOrders"],
            });
            enqueueSnackbar("Deleted successfully", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to delete order", { variant: "error", autoHideDuration: 1500 });
        },
    });

    return {
        adminDeleteOrder: mutation.mutate,
        adminDeleteOrderAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
