import { makeManyResumeOrders } from "@/service/AdminService";
import { useOrderActionMutation } from "@/hooks/useOrderActionMutation";

export function useResumeOrder() {
    const mutation = useOrderActionMutation({
        mutationFn: (variables: Parameters<typeof makeManyResumeOrders>[0]) => makeManyResumeOrders(variables),
        successMessage: "Resumed successfully.",
        errorMessage: "Failed to resume order",
    });

    return {
        makeResume: mutation.mutate,
        makeResumeAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
