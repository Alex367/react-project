import { createContext, type Dispatch, type SetStateAction } from "react";

export type LoginRateLimitTime = number | null;

export type LoginRateLimitContextValue = {
    loginRateLimitTime: LoginRateLimitTime;
    setLoginRateLimitTime: Dispatch<SetStateAction<LoginRateLimitTime>>;
    clearLoginRateLimit: () => void;
    createLoginRateLimit: (rateLimit?: number) => void;
    secondsLeft: number;
    isRateLimited: boolean;
};

export const LoginRateLimitContext = createContext<LoginRateLimitContextValue | undefined>(undefined);
