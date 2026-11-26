import { useContext } from "react";
import { AuthContext } from "./AuthContext";

function useAuthContext() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("Error inside AuthContext.");
    }
    return context;
}

export { useAuthContext };
