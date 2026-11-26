import { useContext } from "react";
import { DateContext } from "./DateContext";

// Custom hook to use the date context
function useDateContext() {
    const context = useContext(DateContext);
    if (context === undefined) {
        throw new Error("useRentalDates must be used within a DateProvider");
    }
    return context;
}

export { useDateContext };
