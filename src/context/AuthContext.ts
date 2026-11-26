import { createContext } from "react";

export type AuthType = "CLIENT" | "EMPLOYEE" | null;

export type RoleMode = NonNullable<AuthType>;

export interface AuthContextValue {
    authType: AuthType;
    isAuthenticated: boolean;
    loginUser: (type: RoleMode) => void;
    logoutUser: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
