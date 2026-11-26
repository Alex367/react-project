import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { DateContext, type DateContextValue, type DateSelectionMode } from "./DateContext";

type DateState = Omit<DateContextValue, "setDateRange" | "clearDates">;

// Initial state with no dates selected
const initialState: DateState = {
    startDate: null,
    endDate: null,
    datesSelected: false,
    selectionMode: "calendar",
    amount: null,
    amountUnit: null,
};

function DateProvider({ children }: Readonly<{ children: ReactNode }>) {
    // Try to get dates from localStorage if available
    const getInitialState = (): DateState => {
        const savedDates = localStorage.getItem("rentalDates");
        if (savedDates) {
            try {
                return JSON.parse(savedDates) as DateState;
            } catch (error) {
                console.error("Error parsing rental dates from localStorage:", error);
                return initialState;
            }
        }
        return initialState;
    };

    const [state, setState] = useState<DateState>(getInitialState);

    // Save dates to localStorage when they change
    useEffect(() => {
        localStorage.setItem("rentalDates", JSON.stringify(state));
    }, [state]);

    // Set both start and end dates together
    const setDateRange = useCallback(
        (
            startDate: string | null,
            endDate: string | null,
            selectionMode?: DateSelectionMode,
            amount?: number | null,
            amountUnit?: string | null,
        ) => {
            setState({
                startDate,
                endDate,
                datesSelected: !!(startDate && endDate),
                selectionMode: selectionMode ?? initialState.selectionMode,
                amount: amount ?? null,
                amountUnit: amountUnit ?? null,
            });
        },
        [],
    );

    // Clear selected dates
    const clearDates = useCallback(() => {
        setState(initialState);
    }, []);

    const contextValue = useMemo(
        () => ({
            startDate: state.startDate,
            endDate: state.endDate,
            datesSelected: state.datesSelected,
            selectionMode: state.selectionMode,
            amount: state.amount,
            amountUnit: state.amountUnit,
            setDateRange,
            clearDates,
        }),
        [state, setDateRange, clearDates],
    );

    return <DateContext.Provider value={contextValue}>{children}</DateContext.Provider>;
}

export { DateProvider };
