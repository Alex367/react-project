import { getOrderHistory } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";
import * as api from "@/api/shared/schema";

export function useGetOrderHistory({ orderNumber }: { orderNumber: api.OrderNumber }) {
    const {
        isPending,
        data: orderHistoryData,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["orderHistory", orderNumber],
        queryFn: async () => {
            const response = await getOrderHistory({ orderNumber });

            if (response.httpStatus !== 200) {
                console.warn("Failed to retrieve order history:", response.message);
                return null;
            }

            return response.data;
        },
    });

    return { isPending, orderHistoryData, isError, error, refetch };
}
