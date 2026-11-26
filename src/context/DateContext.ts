import { createContext } from "react";

export type DateSelectionMode = "calendar" | "duration" | "quick";

export interface DateContextValue {
    startDate: string | null;
    endDate: string | null;
    datesSelected: boolean;
    selectionMode: DateSelectionMode;
    amount: number | null;
    amountUnit: string | null;
    // Callers routinely pass only the dates; the rest default to undefined.
    setDateRange: (
        startDate: string | null,
        endDate: string | null,
        selectionMode?: DateSelectionMode,
        amount?: number | null,
        amountUnit?: string | null,
    ) => void;
    clearDates: () => void;
}

// Context for managing rental dates
export const DateContext = createContext<DateContextValue | undefined>(undefined);
