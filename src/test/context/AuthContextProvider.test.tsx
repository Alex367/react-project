import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "@/context/AuthContextProvider";
import { useAuthContext } from "@/context/useAuthContext";

function mount() {
    const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;
    return renderHook(() => useAuthContext(), { wrapper });
}

beforeEach(() => {
    localStorage.clear();
});

describe("AuthProvider", () => {
    it("starts logged out when nothing is stored", () => {
        const { result } = mount();

        expect(result.current.authType).toBeNull();
        expect(result.current.isAuthenticated).toBe(false);
    });

    it("restores a stored role", () => {
        localStorage.setItem("authType", "EMPLOYEE");

        const { result } = mount();

        expect(result.current.authType).toBe("EMPLOYEE");
        expect(result.current.isAuthenticated).toBe(true);
    });

    it("treats an unknown stored value as logged out", () => {
        // localStorage is user-editable, so garbage must not become a session.
        localStorage.setItem("authType", "SUPERUSER");

        const { result } = mount();

        expect(result.current.authType).toBeNull();
        expect(result.current.isAuthenticated).toBe(false);
    });

    it("persists the role on login", () => {
        const { result } = mount();

        act(() => result.current.loginUser("CLIENT"));

        expect(result.current.authType).toBe("CLIENT");
        expect(result.current.isAuthenticated).toBe(true);
        expect(localStorage.getItem("authType")).toBe("CLIENT");
    });

    it("drops the stored role on logout", () => {
        localStorage.setItem("authType", "CLIENT");
        const { result } = mount();

        act(() => result.current.logoutUser());

        expect(result.current.authType).toBeNull();
        expect(result.current.isAuthenticated).toBe(false);
        expect(localStorage.getItem("authType")).toBeNull();
    });
});
