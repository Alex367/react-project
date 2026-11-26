import { getClientInfo } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";
import * as api from "@/api/shared/schema";

export function useGetClientInfo({ clientId }: { clientId: api.Uuid | undefined }) {
    const {
        isPending,
        data: adminClientData,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["adminOrderClient", clientId],
        queryFn: async () => {
            const response = await getClientInfo({ clientId: clientId! });

            if (response.httpStatus !== 200) {
                console.warn("Failed to retrieve client information:", response.message);
                return null;
            }

            return response.data;
        },
        enabled: Boolean(clientId),
    });

    return { isPending, adminClientData, isError, error, refetch };
}
