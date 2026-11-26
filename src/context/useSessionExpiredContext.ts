import { useContext } from "react";
import { SessionExpiredContext } from "./SessionExpiredContext";

export function useSessionExpiredContext() {
    const context = useContext(SessionExpiredContext);
    if (!context) {
        throw new Error("useSessionExpiredContext must be used within a SessionExpiredContextProvider");
    }
    return context;
}
