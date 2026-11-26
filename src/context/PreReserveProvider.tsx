import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import Properties from "@/config/properties";
import { useAuthContext } from "./useAuthContext";
import { PreReserveActionsContext } from "./PreReserveActionsContext";
import { PreReserveStateContext } from "./PreReserveStateContext";
import { useCartContext } from "./useCartContext";

function PreReserveProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [preReserveDate, setPreReserveDate] = useState(() => {
        const saved = localStorage.getItem("preReserveExpiredDate");
        return saved ? new Date(saved).getTime() : null;
    });

    const [timeLeft, setTimeLeft] = useState(0);
    const [isWarningOpen, setIsWarningOpen] = useState(false);

    const handledExpiryRef = useRef<number | null>(null);
    const warningShownRef = useRef(localStorage.getItem("warningExpireDate"));

    const { clearPreReservation } = useClearPreReservation();
    const { clearCart } = useCartContext();
    const { isAuthenticated } = useAuthContext();

    const createPreReserve = useCallback((expireDate: string) => {
        const value = new Date(expireDate).getTime();
        setPreReserveDate(value);
        localStorage.setItem("preReserveExpiredDate", expireDate);
        handledExpiryRef.current = null;
    }, []);

    const clearPreReserve = useCallback(() => {
        setPreReserveDate(null);
        localStorage.removeItem("preReserveExpiredDate");
        localStorage.removeItem("warningExpireDate");
        handledExpiryRef.current = null;
        warningShownRef.current = null;
        setTimeLeft(0);
        setIsWarningOpen(false);
        handledExpiryRef.current = null;
        warningShownRef.current = null;
    }, []);

    useEffect(() => {
        if (!isAuthenticated || !preReserveDate) return;

        let intervalId: ReturnType<typeof setInterval> | undefined = undefined;

        const tick = () => {
            const diff = Math.max(preReserveDate - Date.now(), 0);
            setTimeLeft(diff);

            if (
                diff > 0 &&
                diff <= Properties.business.reservation.expiryWarningMs &&
                warningShownRef.current !== String(preReserveDate)
            ) {
                warningShownRef.current = String(preReserveDate);
                localStorage.setItem("warningExpireDate", String(preReserveDate));
                setIsWarningOpen(true);
            }

            if (diff === 0) {
                if (handledExpiryRef.current === preReserveDate) return;

                handledExpiryRef.current = preReserveDate;
                clearInterval(intervalId);

                setIsWarningOpen(false);
                clearPreReservation();
                clearPreReserve();
                clearCart();
            }
        };

        tick();
        intervalId = setInterval(tick, 1000);

        return () => clearInterval(intervalId);
    }, [preReserveDate, clearCart, clearPreReservation, isAuthenticated, clearPreReserve]);

    const actionsValue = useMemo(
        () => ({
            createPreReserve,
            clearPreReserve,
        }),
        [createPreReserve, clearPreReserve],
    );

    const stateValue = useMemo(
        () => ({
            timeLeft,
            isWarningOpen,
            setIsWarningOpen,
            preReserveDate,
        }),
        [timeLeft, isWarningOpen, preReserveDate],
    );

    return (
        <PreReserveActionsContext.Provider value={actionsValue}>
            <PreReserveStateContext.Provider value={stateValue}>{children}</PreReserveStateContext.Provider>
        </PreReserveActionsContext.Provider>
    );
}

export { PreReserveProvider };
