import { getDeliveryTariff } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";

export function useDeliveryTariff() {
    const {
        isPending,
        data: deliveryTariffData,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["deliveryTariff"],
        queryFn: () => {
            return getDeliveryTariff();
        },
    });

    return { isPending, deliveryTariffData, isError, error, isSuccess };
}
