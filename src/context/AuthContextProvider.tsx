import { type ReactNode, useEffect, useMemo, useState } from "react";
import { AuthContext, type AuthType, type RoleMode } from "./AuthContext";

/** localStorage can hold anything, so accept only the known roles. */
function readStoredAuthType(): AuthType {
    const stored = localStorage.getItem("authType");
    return stored === "CLIENT" || stored === "EMPLOYEE" ? stored : null;
}

function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [authType, setAuthType] = useState<AuthType>(readStoredAuthType);

    const loginUser = (type: RoleMode) => {
        setAuthType(type);
        localStorage.setItem("authType", type);
    };

    const logoutUser = () => {
        setAuthType(null);
        localStorage.removeItem("authType");
    };

    // Keep tabs in sync: signing in or out in one tab updates the others.
    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== null && event.key !== "authType") return;
            setAuthType(readStoredAuthType());
        };

        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const value = useMemo(
        () => ({
            authType,
            isAuthenticated: !!authType,
            loginUser,
            logoutUser,
        }),
        [authType],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthProvider };
