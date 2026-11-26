import { useParams } from "react-router-dom";
import { getClientOrderDetails } from "@/service/ClientService";
import { useQuery } from "@tanstack/react-query";

export function useClientOrderDetails() {
    const { name = "" } = useParams();

    const {
        isPending,
        data: clientOrderInfo,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["clientOrderInfo", name],
        queryFn: () => {
            return getClientOrderDetails({ orderNumber: name });
        },
    });

    return { isPending, clientOrderInfo, isError, error, isSuccess };
}
