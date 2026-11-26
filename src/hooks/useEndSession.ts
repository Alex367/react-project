import { useCallback } from "react";
import { useSessionCleanup } from "@/hooks/useSessionCleanup";
import { useCartContext } from "@/context/useCartContext";
import { usePreReserveActions } from "@/context/usePreReserveActions";

/**
 * Full client-side teardown of a signed-in session: auth flag, user-scoped
 * query caches, the cart, and the local pre-reservation timer.
 *
 * Both the deliberate logout and the automatic sign-out on an expired session
 * run this, so a user is left in the same state either way. The server-side
 * pre-reservation is cleared separately by the deliberate-logout flow while the
 * session is still valid; on an expired session the backend drops it anyway.
 */
export function useEndSession() {
    const clearAuthSession = useSessionCleanup();
    const { clearCart } = useCartContext();
    const { clearPreReserve } = usePreReserveActions();

    return useCallback(() => {
        clearAuthSession();
        clearPreReserve();
        clearCart();
    }, [clearAuthSession, clearPreReserve, clearCart]);
}
