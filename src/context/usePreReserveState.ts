import { useContext } from "react";
import { PreReserveStateContext } from "./PreReserveStateContext";

function usePreReserveState() {
    const context = useContext(PreReserveStateContext);
    if (context === undefined) {
        throw new Error("usePreReserveState must be used within a PreReserveProvider");
    }
    return context;
}

export { usePreReserveState };
