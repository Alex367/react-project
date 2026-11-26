import { useContext } from "react";
import { ConfirmedPlanContext } from "./ConfirmedPlanContext";

function useConfirmedPlanContext() {
    const context = useContext(ConfirmedPlanContext);
    if (context === undefined) {
        throw new Error("Error inside ConfirmedPlanContext.");
    }
    return context;
}

export { useConfirmedPlanContext };
