import { useMutation } from "@tanstack/react-query";
import { chatSupport } from "@/service/PublicService";
import { enqueueSnackbar } from "notistack";
import { useChatRateLimitContext } from "@/context/useChatRateLimitContext";
import { ApiError } from "@/util/ApiError";

export function useChatSupport() {
    const { createChatRateLimit, chatSecondsLeft, isRateLimited } = useChatRateLimitContext();

    const mutation = useMutation({
        mutationFn: ({ message, conversationId }: Parameters<typeof chatSupport>[0]) => {
            return chatSupport({ message, conversationId });
        },
        onSuccess: async () => {},
        onError: (error) => {
            const isRateLimited = error instanceof ApiError && error.status === 429;

            if (isRateLimited) {
                createChatRateLimit(error.retryValue);
            }

            enqueueSnackbar(error?.message || "Failed to send a message", { variant: "error", autoHideDuration: 1500 });
        },
    });

    return {
        chatSupportMessage: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        chatSecondsLeft,
        isRateLimited,
    };
}
