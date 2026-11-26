import { useCallback, useMemo, useState, type ReactNode } from "react";
import { SessionExpiredContext, type SessionEndReason } from "./SessionExpiredContext";

function SessionExpiredContextProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [sessionEndReason, setSessionEndReason] = useState<SessionEndReason | null>(null);

    // When a session is displaced, the backend flags only the first request;
    // the rest of a parallel burst gets a plain 401. Whichever order those land
    // in, `displaced` is the authoritative answer and must not be downgraded.
    const showSessionExpired = useCallback((reason: SessionEndReason) => {
        setSessionEndReason((current) => (current === "displaced" ? current : reason));
    }, []);
    const dismissSessionExpired = useCallback(() => setSessionEndReason(null), []);

    const value = useMemo(
        () => ({ sessionEndReason, showSessionExpired, dismissSessionExpired }),
        [sessionEndReason, showSessionExpired, dismissSessionExpired],
    );

    return <SessionExpiredContext.Provider value={value}>{children}</SessionExpiredContext.Provider>;
}

export { SessionExpiredContextProvider };
