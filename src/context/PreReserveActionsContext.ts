import { createContext } from "react";

export interface PreReserveActionsContextValue {
    createPreReserve: (expireDate: string) => void;
    clearPreReserve: () => void;
}

export const PreReserveActionsContext = createContext<PreReserveActionsContextValue | undefined>(undefined);
