import { type ReactNode, useCallback, useMemo, useState } from "react";
import { ConfirmedPlanContext } from "./ConfirmedPlanContext";

function ConfirmedPlanProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [confirmedPlanValue, setConfirmedPlanValue] = useState<string | null>(() =>
        localStorage.getItem("confirmedPlan"),
    );

    const changeConfirmedPlan = useCallback((type: string) => {
        setConfirmedPlanValue(type);
        localStorage.setItem("confirmedPlan", type);
    }, []);

    const resetConfirmedPlan = useCallback(() => {
        setConfirmedPlanValue(null);
        localStorage.removeItem("confirmedPlan");
    }, []);

    const contextValue = useMemo(
        () => ({
            confirmedPlanValue,
            setConfirmedPlanValue,
            changeConfirmedPlan,
            resetConfirmedPlan,
        }),
        [confirmedPlanValue, changeConfirmedPlan, resetConfirmedPlan],
    );

    return <ConfirmedPlanContext.Provider value={contextValue}>{children}</ConfirmedPlanContext.Provider>;
}

export { ConfirmedPlanProvider };
