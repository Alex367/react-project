import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LoginRateLimitContext } from "./LoginRateLimitContext";

const DEFAULT_RATE_LIMIT = 60;

const LOGIN_LOCAL_STORAGE_NAME = "loginRateLimitExpiredTime";

function readStoredExpiredTime(): number | null {
    const raw = localStorage.getItem(LOGIN_LOCAL_STORAGE_NAME);
    if (!raw) return null;

    const value = Number(raw);
    if (Number.isNaN(value) || value <= Date.now()) {
        localStorage.removeItem(LOGIN_LOCAL_STORAGE_NAME);
        return null;
    }
    return value;
}

function LoginRateLimitContextProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [loginRateLimitTime, setLoginRateLimitTime] = useState<number | null>(() => readStoredExpiredTime());

    const handledExpiryRef = useRef<number | null>(null);
    const [secondsLeft, setSecondsLeft] = useState(0);

    const createLoginRateLimit = useCallback((rateLimit: number = DEFAULT_RATE_LIMIT) => {
        const until = Date.now() + rateLimit * 1000;
        localStorage.setItem(LOGIN_LOCAL_STORAGE_NAME, String(until));
        setLoginRateLimitTime(until);
        handledExpiryRef.current = null;
    }, []);

    const clearLoginRateLimit = useCallback(() => {
        setLoginRateLimitTime(null);
        localStorage.removeItem(LOGIN_LOCAL_STORAGE_NAME);
        handledExpiryRef.current = null;
    }, []);

    useEffect(() => {
        if (!loginRateLimitTime) {
            return;
        }

        let intervalId: ReturnType<typeof setInterval> | undefined = undefined;

        const tick = () => {
            const diff = Math.max(loginRateLimitTime - Date.now(), 0);
            setSecondsLeft(diff);

            if (diff <= 1000) {
                if (handledExpiryRef.current === loginRateLimitTime) return;

                handledExpiryRef.current = loginRateLimitTime;
                clearInterval(intervalId);

                setSecondsLeft(0);
                clearLoginRateLimit();
            }
        };

        tick();

        intervalId = setInterval(tick, 1000);

        return () => clearInterval(intervalId);
    }, [loginRateLimitTime, clearLoginRateLimit]);

    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== LOGIN_LOCAL_STORAGE_NAME) return;
            setLoginRateLimitTime(readStoredExpiredTime());
        };

        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const value = useMemo(
        () => ({
            loginRateLimitTime,
            setLoginRateLimitTime,
            createLoginRateLimit,
            clearLoginRateLimit,
            secondsLeft,
            isRateLimited: loginRateLimitTime !== null && secondsLeft > 0,
        }),
        [loginRateLimitTime, secondsLeft, createLoginRateLimit, clearLoginRateLimit],
    );

    return <LoginRateLimitContext.Provider value={value}>{children}</LoginRateLimitContext.Provider>;
}

export { LoginRateLimitContextProvider };
