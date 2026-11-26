import { routes } from "@/config/routes";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllItems, getAvailableItems } from "@/service/PublicService";
import { useLocation } from "react-router-dom";
import { useDateContext } from "@/context/useDateContext";
import type * as api from "@/api/shared/schema";

const ADMIN_PAGE = routes.employeeAdminItems();

type ProductsQuery = Parameters<typeof getAllItems>[0];

const EMPTY_PAGE: api.ItemsResponseDto = { items: [], totalPages: 0, totalElements: 0 };

export function useProducts({ category, page, size, priceSort }: ProductsQuery = {}) {
    const queryClient = useQueryClient();
    const { startDate, endDate, datesSelected } = useDateContext();

    const location = useLocation();
    const isValidRange = Boolean(startDate && endDate && datesSelected);

    const mode = isValidRange && location.pathname !== ADMIN_PAGE ? "available" : "all";

    const buildQueryKey = (targetPage: number | null | undefined) => [
        "product",
        mode,
        startDate,
        endDate,
        category,
        targetPage,
        size,
        priceSort,
    ];

    const buildQueryFn = (targetPage: number | null | undefined) => () => {
        // startDate/endDate are non-null whenever mode is "available"; the check narrows them for TS.
        if (mode === "available" && startDate && endDate) {
            return getAvailableItems({ startDate, endDate, category, page: targetPage, size, priceSort });
        }
        return getAllItems({ category, page: targetPage, size, priceSort });
    };

    const {
        isPending,
        data: products = EMPTY_PAGE,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: buildQueryKey(page),
        queryFn: buildQueryFn(page),
    });

    /**
     * Warms the cache for a neighbouring page. Unlike the `prefetchQuery` this
     * replaces, `query` rejects on failure — and a prefetch nobody is waiting on
     * must not surface as an unhandled rejection, so the error is dropped here.
     * The page is fetched again for real if the user actually navigates to it.
     */
    const prefetchPage = (targetPage: number) => {
        queryClient
            .query({ queryKey: buildQueryKey(targetPage), queryFn: buildQueryFn(targetPage) })
            .catch(() => undefined);
    };

    // pre-fetching
    if (products.items?.length) {
        if (page != null && page < products.totalPages) {
            prefetchPage(page + 1);
        }
        if (page != null && page > 1) {
            prefetchPage(page - 1);
        }
    }

    const fetchProductsPage = (targetPage: number) =>
        queryClient.query({ queryKey: buildQueryKey(targetPage), queryFn: buildQueryFn(targetPage) });

    return { isPending, products, isError, error, isSuccess, fetchProductsPage };
}
