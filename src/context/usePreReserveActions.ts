import { useContext } from "react";
import { PreReserveActionsContext } from "./PreReserveActionsContext";

function usePreReserveActions() {
    const context = useContext(PreReserveActionsContext);
    if (context === undefined) {
        throw new Error("usePreReserveActions must be used within a PreReserveProvider");
    }
    return context;
}

export { usePreReserveActions };
