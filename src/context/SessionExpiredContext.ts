import { createContext } from "react";

/**
 * Why the session ended: `displaced` — the backend answered 401 `SessionExpired`,
 * which it only does when a newer sign-in took the session's place; `expired` —
 * a plain 401, meaning the session is simply gone (idle timeout, revocation).
 */
export type SessionEndReason = "displaced" | "expired";

export type SessionExpiredContextType = {
    sessionEndReason: SessionEndReason | null;
    showSessionExpired: (reason: SessionEndReason) => void;
    dismissSessionExpired: () => void;
};

export const SessionExpiredContext = createContext<SessionExpiredContextType | undefined>(undefined);
