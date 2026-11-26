import { createContext, type Dispatch, type SetStateAction } from "react";

export interface ConfirmedPlanContextValue {
    confirmedPlanValue: string | null;
    setConfirmedPlanValue: Dispatch<SetStateAction<string | null>>;
    changeConfirmedPlan: (type: string) => void;
    resetConfirmedPlan: () => void;
}

export const ConfirmedPlanContext = createContext<ConfirmedPlanContextValue | undefined>(undefined);
