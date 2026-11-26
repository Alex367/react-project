import { createContext, type Dispatch, type SetStateAction } from "react";

export interface PreReserveStateContextValue {
    /** Milliseconds until the pre-reservation expires. */
    timeLeft: number;
    isWarningOpen: boolean;
    setIsWarningOpen: Dispatch<SetStateAction<boolean>>;
    /** Expiry as an epoch timestamp, or null when nothing is pre-reserved. */
    preReserveDate: number | null;
}

export const PreReserveStateContext = createContext<PreReserveStateContextValue | undefined>(undefined);
