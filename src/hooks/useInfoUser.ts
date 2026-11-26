import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getClientAccountInfo } from "@/service/ClientService";
import { getAdminAccountInfo } from "@/service/EmployeeService";
import { useAuthContext } from "@/context/useAuthContext";
import type { AuthType } from "@/context/AuthContext";
import { useSessionExpiredContext } from "@/context/useSessionExpiredContext";
import Properties from "@/config/properties";
import { ApiError } from "@/util/ApiError";
import { useEndSession } from "@/hooks/useEndSession";

/**
 * The session cookie itself is no longer usable.
 *
 * Only 401 counts. A 403 means the cookie is perfectly valid but this role may
 * not call that endpoint — exactly what the backend answers when a client
 * session hits `/employee/info` during a role switch. Treating that as a dead
 * session used to sign the freshly logged-in user straight back out.
 */
function isSessionRejected(error: unknown): error is ApiError {
    return error instanceof ApiError && error.status === 401;
}

/** Rate limited — the session is still fine, so retrying immediately only makes it worse. */
function isRateLimited(error: unknown): boolean {
    return error instanceof ApiError && error.status === 429;
}

/** Roles are forbidden from each other's endpoints; that is not a session failure. */
function isForbidden(error: unknown): boolean {
    return error instanceof ApiError && error.status === 403;
}

/**
 * How long until the next session ping, or `false` to stop pinging.
 *
 * The backend session times out on inactivity, so this poll is not just a check
 * — it is what keeps a signed-in user's session alive, because every request
 * resets that idle timer. It therefore has to survive a failed request: parking
 * the poll on the first hiccup would let the session quietly idle out while the
 * user is still working, which is exactly what the poll exists to prevent.
 *
 * Only two things stop it: being signed out (nothing to keep alive) and a 401
 * (the session is already gone, so another ping would only 401 again).
 */
export function sessionPingDelay(authType: AuthType, error: unknown): number | false {
    if (authType !== "CLIENT" && authType !== "EMPLOYEE") return false;
    if (isSessionRejected(error)) return false;

    return Properties.repeatRequest;
}

export function useInfoUser() {
    const { authType } = useAuthContext();
    const endSession = useEndSession();
    const { showSessionExpired } = useSessionExpiredContext();

    const query = useQuery({
        queryKey: ["user", authType],
        queryFn: async () => {
            if (authType === "CLIENT") {
                return await getClientAccountInfo();
            }

            if (authType === "EMPLOYEE") {
                return await getAdminAccountInfo();
            }

            return null;
        },
        enabled: !!authType,
        staleTime: Infinity,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        retry: (failureCount, error) => {
            if (isSessionRejected(error) || isForbidden(error) || isRateLimited(error)) {
                return false;
            }
            return failureCount < 2;
        },
        refetchInterval: (query) => sessionPingDelay(authType, query.state.error),
        // Keep pinging while the tab sits in the background — an idle-timed
        // session would otherwise expire under an open tab.
        refetchIntervalInBackground: true,
    });

    const { error } = query;

    // A 401 on the session poll means the session is gone — tear it down and
    // tell the user why. A plain 401 only says the session ended (idle timeout,
    // revocation), so it is reported as `expired`; a session displaced by a
    // newer sign-in is flagged `SessionExpired` by the backend and reaches the
    // modal as `displaced` through the response interceptor, which wins over
    // this generic report if both fire.
    useEffect(() => {
        if (!isSessionRejected(error)) return;

        // `loginUser` writes localStorage synchronously, but React may not have
        // re-rendered with the new role yet. If the stored role has already
        // moved on, this failure belongs to the session we just left — not to
        // the one that is signing in.
        if (localStorage.getItem("authType") !== authType) return;

        endSession();
        showSessionExpired("expired");
    }, [error, authType, endSession, showSessionExpired]);

    return query;
}
