import { useInfiniteQuery } from "@tanstack/react-query";
import { getAdminAllOrders } from "@/service/EmployeeService";
import type * as api from "@/api/shared/schema";

/** Keyset cursor: the last order of the previous page. */
interface OrdersPageParam {
    lastId: api.Uuid;
    lastStartDate: api.Timestamp;
}

type OrdersQuery = Parameters<typeof getAdminAllOrders>[0];

export function useOrdersByStatus({ status, size = undefined, dateSort = undefined }: OrdersQuery) {
    const query = useInfiniteQuery({
        queryKey: ["addOrders", { status, size, dateSort }],
        initialPageParam: null as OrdersPageParam | null,
        queryFn: async ({ pageParam }) => {
            return await getAdminAllOrders({
                status,
                size,
                dateSort,
                lastId: pageParam?.lastId,
                lastStartDate: pageParam?.lastStartDate,
            });
        },
        getNextPageParam: (lastPage): OrdersPageParam | undefined => {
            const pageOrders = lastPage ?? [];
            if (pageOrders.length === 0) return undefined;
            if (size !== undefined && pageOrders.length < size) return undefined;

            const lastOrder = pageOrders[pageOrders.length - 1];

            return {
                lastId: lastOrder.orderId,
                lastStartDate: lastOrder.startDate,
            };
        },
    });

    const orders = query.data?.pages.flat() ?? [];

    return {
        ...query,
        orders,
    };
}
