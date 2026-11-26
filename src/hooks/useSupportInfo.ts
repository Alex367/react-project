import { useQuery } from "@tanstack/react-query";
import { getSupportInfo } from "@/service/PublicService";

export function useSupportInfo() {
    const {
        isPending,
        data: supportData,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["supportData"],
        queryFn: async () => {
            return (await getSupportInfo()) ?? null;
        },
    });

    return { isPending, supportData, isError, error, isSuccess };
}
