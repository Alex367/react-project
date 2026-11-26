import { getOrderInfo } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";
import * as api from "@/api/shared/schema";

export function useGetOrderInfo({ orderNumber }: { orderNumber: api.OrderNumber }) {
    const {
        isPending,
        data: adminOrderData,
        isError,
        error,
        isSuccess,
        refetch,
    } = useQuery({
        queryKey: ["adminOrderInfo", orderNumber],
        queryFn: async () => {
            const response = await getOrderInfo({ orderNumber });
            if (response.httpStatus !== 200) {
                throw new Error(response.message || "Failed to retrieve order data.");
            }

            return response.data;
        },
    });

    return { isPending, adminOrderData, isError, error, isSuccess, refetch };
}
