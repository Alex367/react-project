import { useContext } from "react";
import { LoginRateLimitContext } from "./LoginRateLimitContext";

function useLoginRateLimitContext() {
    const context = useContext(LoginRateLimitContext);
    if (context === undefined) {
        throw new Error("Error inside LoginRateLimitContext.");
    }
    return context;
}

export { useLoginRateLimitContext };
