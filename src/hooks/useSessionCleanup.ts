import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthContext } from "@/context/useAuthContext";

/**
 * Tears down every trace of the signed-in session on the client.
 *
 * Both the deliberate logout (`useLogout`) and the automatic sign-out that
 * happens when the server rejects the session (`useInfoUser`) go through this
 * so the two paths can never drift apart: the same auth flag is dropped and the
 * same user-scoped caches are purged.
 */
export function useSessionCleanup() {
    const { logoutUser } = useAuthContext();
    const queryClient = useQueryClient();

    return useCallback(() => {
        logoutUser();
        queryClient.removeQueries({ queryKey: ["user"] });
        queryClient.removeQueries({ queryKey: ["clientOrders"] });
    }, [logoutUser, queryClient]);
}
