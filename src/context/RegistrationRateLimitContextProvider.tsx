import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { RegistrationRateLimitContext } from "./RegistrationRateLimitContext";

const DEFAULT_RATE_LIMIT = 60;

const REGISTRATION_LOCAL_STORAGE_NAME = "registrationRateLimitExpiredTime";

function readStoredExpiredTime(): number | null {
    const raw = localStorage.getItem(REGISTRATION_LOCAL_STORAGE_NAME);
    if (!raw) return null;

    const value = Number(raw);
    if (Number.isNaN(value) || value <= Date.now()) {
        localStorage.removeItem(REGISTRATION_LOCAL_STORAGE_NAME);
        return null;
    }
    return value;
}

function RegistrationRateLimitContextProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [registrationRateLimitTime, setRegistrationRateLimitTime] = useState<number | null>(() =>
        readStoredExpiredTime(),
    );

    const handledExpiryRef = useRef<number | null>(null);
    const [registrationSecondsLeft, setRegistrationSecondsLeft] = useState(0);

    const createRegistrationRateLimit = useCallback((rateLimit: number = DEFAULT_RATE_LIMIT) => {
        const until = Date.now() + rateLimit * 1000;

        localStorage.setItem(REGISTRATION_LOCAL_STORAGE_NAME, String(until));
        setRegistrationRateLimitTime(until);
        handledExpiryRef.current = null;
    }, []);

    const clearRegistrationRateLimit = useCallback(() => {
        setRegistrationRateLimitTime(null);
        localStorage.removeItem(REGISTRATION_LOCAL_STORAGE_NAME);
        handledExpiryRef.current = null;
    }, []);

    useEffect(() => {
        if (!registrationRateLimitTime) {
            return;
        }

        let intervalId: ReturnType<typeof setInterval> | undefined = undefined;

        const tick = () => {
            const diff = Math.max(registrationRateLimitTime - Date.now(), 0);
            setRegistrationSecondsLeft(diff);

            if (diff <= 1000) {
                if (handledExpiryRef.current === registrationRateLimitTime) return;

                handledExpiryRef.current = registrationRateLimitTime;
                clearInterval(intervalId);

                setRegistrationSecondsLeft(0);
                clearRegistrationRateLimit();
            }
        };

        tick();

        intervalId = setInterval(tick, 1000);

        return () => clearInterval(intervalId);
    }, [registrationRateLimitTime, clearRegistrationRateLimit]);

    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== REGISTRATION_LOCAL_STORAGE_NAME) return;
            setRegistrationRateLimitTime(readStoredExpiredTime());
        };

        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const value = useMemo(
        () => ({
            registrationRateLimitTime,
            setRegistrationRateLimitTime,
            createRegistrationRateLimit,
            clearRegistrationRateLimit,
            registrationSecondsLeft,
            isRateLimited: registrationRateLimitTime !== null && registrationSecondsLeft > 0,
        }),
        [registrationRateLimitTime, registrationSecondsLeft, createRegistrationRateLimit, clearRegistrationRateLimit],
    );

    return <RegistrationRateLimitContext.Provider value={value}>{children}</RegistrationRateLimitContext.Provider>;
}

export { RegistrationRateLimitContextProvider };
