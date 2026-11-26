import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "./useDebounce";
import { searchAllItems } from "@/service/PublicService";
import { MIN_SEARCH_LENGTH, SEARCH_DEBOUNCE_DELAY } from "@/util/GlobalVariables";

export function useSearch({ searchQuery = "" }) {
    const trimmedSearchQuery = searchQuery.trim();

    const debouncedSearch = useDebounce(trimmedSearchQuery, SEARCH_DEBOUNCE_DELAY);

    const {
        isPending,
        data: products,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: debouncedSearch.length >= MIN_SEARCH_LENGTH ? ["search", debouncedSearch] : ["search", ""],
        queryFn: () => {
            return searchAllItems({ query: debouncedSearch });
        },
        enabled: !!debouncedSearch && debouncedSearch.length >= MIN_SEARCH_LENGTH,
    });

    return { isPending, products, isError, error, isSuccess };
}
