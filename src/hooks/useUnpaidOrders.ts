import { getUnpaidOrders } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";

export function useUnpaidOrders() {
    const {
        isPending,
        data: unpaidOrdersData,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["unpaidOrders"],
        queryFn: async () => {
            const response = await getUnpaidOrders();
            if (response.httpStatus !== 200) {
                throw new Error(response.message || "Failed to retrieve unpaid orders.");
            }

            return response.data;
        },
    });

    return { isPending, unpaidOrdersData, isError, error, refetch };
}
