import { undoTransitionOrder } from "@/service/OwnerService";
import { useOrderActionMutation } from "@/hooks/useOrderActionMutation";

export function useUndoTransition() {
    const mutation = useOrderActionMutation({
        // Unlike the bulk actions, this service returns a result envelope instead of
        // throwing, so a non-200 has to be turned into a rejection here.
        mutationFn: async (variables: Parameters<typeof undoTransitionOrder>[0]) => {
            const result = await undoTransitionOrder(variables);

            if (result.httpStatus !== 200) {
                throw new Error(result.message || "Failed to undo transition.");
            }
        },
        successMessage: "Undo transition is successfull.",
        errorMessage: "Failed to undo transition",
    });

    return {
        makeUndoTransition: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
