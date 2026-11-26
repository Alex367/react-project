import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useInfoUser } from "@/hooks/useInfoUser";
import { useAuthContext } from "@/context/useAuthContext";
import { useEndSession } from "@/hooks/useEndSession";
import { useSessionExpiredContext } from "@/context/useSessionExpiredContext";
import { setSessionExpiredHandler } from "@/api/shared/clientManager";

function SessionWatcher() {
    useInfoUser();

    const { authType } = useAuthContext();
    const { pathname } = useLocation();
    const queryClient = useQueryClient();
    const endSession = useEndSession();
    const { showSessionExpired } = useSessionExpiredContext();
    const isFirstRun = useRef(true);
    const lastRole = useRef(authType);

    // When any request comes back 401 `SessionExpired` — the backend's marker
    // for a session displaced by a newer sign-in — tear the session down and
    // surface the modal with that exact reason. Registered here because this
    // component sits inside every provider the teardown touches.
    useEffect(() => {
        setSessionExpiredHandler(() => {
            endSession();
            showSessionExpired("displaced");
        });
        return () => setSessionExpiredHandler(null);
    }, [endSession, showSessionExpired]);

    useEffect(() => {
        if (isFirstRun.current) {
            isFirstRun.current = false;
            lastRole.current = authType;
            return;
        }

        // A role change means a login just fetched this role's info and
        // navigated here itself; re-asking now is a duplicate request.
        if (lastRole.current !== authType) {
            lastRole.current = authType;
            return;
        }

        if (!authType) return;

        // Don't re-poll while the last check is in an error/back-off state
        // (e.g. a 429) — that would just pile on more requests.
        const state = queryClient.getQueryState(["user", authType]);
        if (state?.status === "error") return;

        queryClient.invalidateQueries({ queryKey: ["user", authType] });
    }, [pathname, authType, queryClient]);

    return null;
}

export default SessionWatcher;
