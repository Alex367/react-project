import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getInstancesKPI } from "@/service/AdminService";

export function useInstanceKPI({ startDate, endDate }: { startDate: string; endDate: string }) {
    const { name = "" } = useParams();

    const {
        isPending,
        data: instanceKPI,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["intanceKPI", name, startDate, endDate],
        queryFn: () => {
            return getInstancesKPI({ itemName: name, startDate, endDate });
        },
    });

    return { isPending, instanceKPI, isError, error, isSuccess };
}
