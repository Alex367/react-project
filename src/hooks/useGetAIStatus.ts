import { getAIChatStatus } from "@/service/AdminService";
import { useQuery } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { useEffect } from "react";

export function useGetAIStatus() {
    const {
        isPending,
        data: statusAIChat,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["aiStatusChat"],
        queryFn: async () => {
            const response = await getAIChatStatus();
            if (response.httpStatus !== 200) {
                throw new Error(response.message || "Failed to retrieve AI status.");
            }

            return response;
        },
    });

    useEffect(() => {
        if (isError) {
            enqueueSnackbar(error?.message || "Failed to load AI status", {
                variant: "error",
                autoHideDuration: 1500,
            });
        }
    }, [isError, error]);

    return { isPending, statusAIChat, isError, error, isSuccess };
}
