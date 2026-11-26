import { makeManyHoldOrders } from "@/service/AdminService";
import { useOrderActionMutation } from "@/hooks/useOrderActionMutation";

export function useHoldOrder() {
    const mutation = useOrderActionMutation({
        mutationFn: (variables: Parameters<typeof makeManyHoldOrders>[0]) => makeManyHoldOrders(variables),
        successMessage: "Hold created.",
        errorMessage: "Failed to create hold",
    });

    return {
        makeHold: mutation.mutate,
        makeHoldAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
