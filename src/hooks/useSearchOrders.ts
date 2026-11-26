import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "./useDebounce";
import { MIN_SEARCH_ORDERS_LENGTH, SEARCH_DEBOUNCE_DELAY } from "@/util/GlobalVariables";
import { searchAllOrders } from "@/service/EmployeeService";

export function useSearchOrders({ searchQuery = "" }) {
    const trimmedSearchQuery = searchQuery.trim();

    const debouncedSearch = useDebounce(trimmedSearchQuery, SEARCH_DEBOUNCE_DELAY);

    const {
        isPending,
        data: orders,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey:
            debouncedSearch.length >= MIN_SEARCH_ORDERS_LENGTH
                ? ["searchOrders", debouncedSearch]
                : ["searchOrders", ""],
        queryFn: () => {
            return searchAllOrders({ query: debouncedSearch });
        },
        enabled: !!debouncedSearch && debouncedSearch.length >= MIN_SEARCH_ORDERS_LENGTH,
    });

    return { isPending, orders, isError, error, isSuccess };
}
