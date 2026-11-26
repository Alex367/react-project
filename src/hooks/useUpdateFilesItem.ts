import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateFilesItem } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useUpdateFilesItem() {
    const itemInfoData = useQueryClient();
    const mutation = useMutation({
        mutationFn: ({ dto, files }: Parameters<typeof updateFilesItem>[0]) => {
            return updateFilesItem({ dto, files });
        },
        onSuccess: async () => {
            await itemInfoData.invalidateQueries({
                queryKey: ["itemInfo"],
            });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to update files", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        updateFiles: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
