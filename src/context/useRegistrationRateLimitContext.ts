import { useContext } from "react";
import { RegistrationRateLimitContext } from "./RegistrationRateLimitContext";

function useRegistrationRateLimitContext() {
    const context = useContext(RegistrationRateLimitContext);
    if (context === undefined) {
        throw new Error("Error inside RegistrationRateLimitContext.");
    }
    return context;
}

export { useRegistrationRateLimitContext };
