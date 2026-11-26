import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateContacts } from "@/service/AdminService";
import { enqueueSnackbar } from "notistack";

export function useUpdateContacts() {
    const itemDetailsData = useQueryClient();

    const mutation = useMutation({
        mutationFn: ({
            whatsappPhone,
            telegramChannel,
            telegramSupport,
            instagramUsername,
        }: Parameters<typeof updateContacts>[0]) => {
            return updateContacts({ whatsappPhone, telegramChannel, telegramSupport, instagramUsername });
        },
        onSuccess: async () => {
            await itemDetailsData.invalidateQueries({
                queryKey: ["supportData"],
            });

            enqueueSnackbar("Contacts info updated", {
                variant: "success",
                autoHideDuration: 1000,
            });
        },
        onError: (error) => {
            enqueueSnackbar(error?.message || "Failed to update contacts", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        updateContactsData: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
