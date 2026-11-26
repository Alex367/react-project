import { useQuery } from "@tanstack/react-query";
import { getClientOrderAll } from "@/service/ClientService";

export function useClientOrders() {
    const {
        isPending,
        data: clientOrdersData,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["clientOrders"],
        queryFn: getClientOrderAll,
    });

    return { isPending, clientOrdersData, isError, error, isSuccess };
}
