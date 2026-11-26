import { useMutation, useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";

/**
 * Every view that shows an order's state. An order action can change what any of
 * them display, so they are all refreshed together: the board list, the detail
 * page, and the status history.
 */
const ORDER_QUERY_KEYS = [["addOrders"], ["adminOrderInfo"], ["orderHistory"]];

/**
 * Shared wiring for the admin order actions (hold, fail, resume, undo): run the
 * request, refresh every order view, and report the outcome. Each action differs
 * only in the request it sends and the words it reports, so those are the
 * arguments — the rest lives here once.
 */
export function useOrderActionMutation<TData, TVariables>({
    mutationFn,
    successMessage,
    errorMessage,
}: {
    mutationFn: (variables: TVariables) => Promise<TData>;
    successMessage: string;
    errorMessage: string;
}) {
    const queryClient = useQueryClient();

    return useMutation<TData, Error, TVariables>({
        mutationFn,
        onSuccess: async () => {
            await Promise.all(ORDER_QUERY_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
            enqueueSnackbar(successMessage, { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || errorMessage, {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });
}
