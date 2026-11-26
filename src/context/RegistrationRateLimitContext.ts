import { createContext, type Dispatch, type SetStateAction } from "react";

export type RegistrationRateLimitContextTime = number | null;

export type RegistrationRateLimitContextValue = {
    registrationRateLimitTime: RegistrationRateLimitContextTime;
    setRegistrationRateLimitTime: Dispatch<SetStateAction<RegistrationRateLimitContextTime>>;
    clearRegistrationRateLimit: () => void;
    createRegistrationRateLimit: (rateLimit?: number) => void;
    registrationSecondsLeft: number;
    isRateLimited: boolean;
};

export const RegistrationRateLimitContext = createContext<RegistrationRateLimitContextValue | undefined>(undefined);
