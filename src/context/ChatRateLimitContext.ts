import { createContext, type Dispatch, type SetStateAction } from "react";

export type ChatRateLimitTime = number | null;

export type ChatRateLimitContextValue = {
    chatRateLimitTime: ChatRateLimitTime;
    setChatRateLimitTime: Dispatch<SetStateAction<ChatRateLimitTime>>;
    clearChatRateLimit: () => void;
    createChatRateLimit: (rateLimit?: number) => void;
    chatSecondsLeft: number;
    isRateLimited: boolean;
};

export const ChatRateLimitContext = createContext<ChatRateLimitContextValue | undefined>(undefined);
