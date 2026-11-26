import { toggleAIChat } from "@/service/AdminService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";

export function useToggleAiChat() {
    const currentStatus = useQueryClient();

    const mutation = useMutation({
        mutationFn: async ({ enabled }: Parameters<typeof toggleAIChat>[0]) => {
            const result = await toggleAIChat({ enabled });

            if (result.httpStatus !== 200) {
                throw new Error(result.message || "Failed to update status.");
            }
        },
        onSuccess: async () => {
            await currentStatus.invalidateQueries({
                queryKey: ["aiStatusChat"],
            });
            enqueueSnackbar("Toggle AI successfull.", { variant: "success", autoHideDuration: 1000 });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to update status", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        toggleAI: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
