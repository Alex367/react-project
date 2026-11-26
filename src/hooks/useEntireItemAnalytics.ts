import { useQuery } from "@tanstack/react-query";
import { getEntireItemAnalytics } from "@/service/AdminService";
import { useParams } from "react-router-dom";

export function useEntireItemAnalytics({ startDate, endDate }: { startDate: string; endDate: string }) {
    const { name = "" } = useParams();

    const {
        isPending,
        data: analyticsInfo,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["analyticsData", name, startDate, endDate],
        queryFn: () => {
            return getEntireItemAnalytics({ itemName: name, startDate, endDate });
        },
    });

    return { isPending, analyticsInfo, isError, error, isSuccess };
}
