import { createItem } from "@/service/AdminService";
import { useMutation } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";

export function useCreateItem() {
    const mutation = useMutation({
        mutationFn: async ({ dto, files }: Parameters<typeof createItem>[0]) => {
            const result = await createItem({ dto, files });

            if (result.httpStatus !== 201) {
                throw new Error(result.message || "Item creation failed.");
            }
            return result;
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to create an item", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        adminCreateNewItem: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
