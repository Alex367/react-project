import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChatRateLimitContext } from "./ChatRateLimitContext";

const DEFAULT_RATE_LIMIT = 60;

const CHAT_LOCAL_STORAGE_NAME = "chatRateLimitExpiredTime";

function readStoredExpiredTime(): number | null {
    const raw = localStorage.getItem(CHAT_LOCAL_STORAGE_NAME);
    if (!raw) return null;

    const value = Number(raw);
    if (Number.isNaN(value) || value <= Date.now()) {
        localStorage.removeItem(CHAT_LOCAL_STORAGE_NAME);
        return null;
    }
    return value;
}

function ChatRateLimitContextProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [chatRateLimitTime, setChatRateLimitTime] = useState<number | null>(() => readStoredExpiredTime());

    const handledExpiryRef = useRef<number | null>(null);
    const [chatSecondsLeft, setChatSecondsLeft] = useState(0);

    const createChatRateLimit = useCallback((rateLimit: number = DEFAULT_RATE_LIMIT) => {
        const until = Date.now() + rateLimit * 1000;

        localStorage.setItem(CHAT_LOCAL_STORAGE_NAME, String(until));
        setChatRateLimitTime(until);
        handledExpiryRef.current = null;
    }, []);

    const clearChatRateLimit = useCallback(() => {
        setChatRateLimitTime(null);
        localStorage.removeItem(CHAT_LOCAL_STORAGE_NAME);
        handledExpiryRef.current = null;
    }, []);

    useEffect(() => {
        if (!chatRateLimitTime) {
            return;
        }

        let intervalId: ReturnType<typeof setInterval> | undefined = undefined;

        const tick = () => {
            const diff = Math.max(chatRateLimitTime - Date.now(), 0);
            setChatSecondsLeft(diff);

            if (diff <= 1000) {
                if (handledExpiryRef.current === chatRateLimitTime) return;

                handledExpiryRef.current = chatRateLimitTime;
                clearInterval(intervalId);

                setChatSecondsLeft(0);
                clearChatRateLimit();
            }
        };

        tick();

        intervalId = setInterval(tick, 1000);

        return () => clearInterval(intervalId);
    }, [chatRateLimitTime, clearChatRateLimit]);

    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== CHAT_LOCAL_STORAGE_NAME) return;
            setChatRateLimitTime(readStoredExpiredTime());
        };

        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const value = useMemo(
        () => ({
            chatRateLimitTime,
            setChatRateLimitTime,
            createChatRateLimit,
            clearChatRateLimit,
            chatSecondsLeft,
            isRateLimited: chatRateLimitTime !== null && chatSecondsLeft > 0,
        }),
        [chatRateLimitTime, chatSecondsLeft, createChatRateLimit, clearChatRateLimit],
    );

    return <ChatRateLimitContext.Provider value={value}>{children}</ChatRateLimitContext.Provider>;
}

export { ChatRateLimitContextProvider };
