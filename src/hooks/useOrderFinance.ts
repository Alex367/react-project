import { getOrderFinance } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";
import * as api from "@/api/shared/schema";

export function useOrderFinance({ orderNumber }: { orderNumber: api.OrderNumber }) {
    const {
        isPending,
        data: orderFinanceData,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["orderFinance", orderNumber],
        queryFn: async () => {
            const response = await getOrderFinance({ orderNumber });
            if (response.httpStatus !== 200) {
                throw new Error(response.message || "Failed to retrieve order finance.");
            }

            return response.data;
        },
    });

    return { isPending, orderFinanceData, isError, error, refetch };
}
