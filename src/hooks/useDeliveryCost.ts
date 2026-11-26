import { calculateDeliveryCost } from "@/service/ClientService";
import { useQuery } from "@tanstack/react-query";

type CartEntry = {
    item: { name: string };
    serialNumbers: string[];
};

function toGetDeliveryCostPayload(cartEntries: CartEntry[]) {
    const quantities = new Map<string, number>();

    for (const entry of cartEntries) {
        const current = quantities.get(entry.item.name) ?? 0;
        quantities.set(entry.item.name, current + entry.serialNumbers.length);
    }

    return {
        items: Array.from(quantities, ([itemName, quantity]) => ({ itemName, quantity })),
    };
}

export function useDeliveryCost(cartEntries: CartEntry[]) {
    const payload = toGetDeliveryCostPayload(cartEntries);

    const {
        isPending,
        data: deliveryCostData,
        isError,
        error,
        isSuccess,
        refetch,
    } = useQuery({
        queryKey: ["deliveryCost", payload.items],
        queryFn: () => calculateDeliveryCost(payload),
        enabled: payload.items.length > 0,
        retry: 2,
    });

    return { isPending, deliveryCostData, isError, error, isSuccess, refetch };
}
