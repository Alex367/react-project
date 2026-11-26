import { makeManyFailedOrders } from "@/service/AdminService";
import { useOrderActionMutation } from "@/hooks/useOrderActionMutation";

export function useFailedOrder() {
    const mutation = useOrderActionMutation({
        mutationFn: (variables: Parameters<typeof makeManyFailedOrders>[0]) => makeManyFailedOrders(variables),
        successMessage: "Marked as failed.",
        errorMessage: "Failed to change status to failed",
    });

    return {
        makeFailed: mutation.mutate,
        makeFailedAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
