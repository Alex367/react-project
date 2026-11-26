import { useSessionExpiredContext } from "@/context/useSessionExpiredContext";
import SessionExpiredModal from "./SessionExpiredModal";

function SessionExpiredGate() {
    const { sessionEndReason, dismissSessionExpired } = useSessionExpiredContext();
    return sessionEndReason ? <SessionExpiredModal reason={sessionEndReason} onClose={dismissSessionExpired} /> : null;
}

export { SessionExpiredGate };
