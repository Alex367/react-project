import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enqueueSnackbar } from "notistack";
import { authenticateClient, authenticateEmployee } from "@/service/PublicService";
import { getClientAccountInfo } from "@/service/ClientService";
import { getAdminAccountInfo } from "@/service/EmployeeService";
import type { RoleMode } from "@/context/AuthContext";
import { routes } from "@/config/routes";
import { AuthProvider } from "@/context/AuthContextProvider";
import { CartProvider } from "@/context/CartContextProvider";
import { PreReserveProvider } from "@/context/PreReserveProvider";
import { SessionExpiredContextProvider } from "@/context/SessionExpiredContextProvider";
import { LoginRateLimitContextProvider } from "@/context/LoginRateLimitContextProvider";
import { useLogin } from "@/hooks/useLogin";
import { useInfoUser } from "@/hooks/useInfoUser";

vi.mock("@/service/PublicService", () => ({
    authenticateClient: vi.fn(),
    authenticateEmployee: vi.fn(),
}));
vi.mock("@/service/ClientService", () => ({
    getClientAccountInfo: vi.fn(),
    // PreReserveProvider reaches for this; the tests never let a reservation expire.
    clearPreReservation: vi.fn(),
}));
vi.mock("@/service/EmployeeService", () => ({
    getAdminAccountInfo: vi.fn(),
}));
vi.mock("notistack", () => ({
    enqueueSnackbar: vi.fn(),
}));

const navigate = vi.fn();
vi.mock("react-router-dom", () => ({
    useNavigate: () => navigate,
}));

const credentials = { email: "client@example.com", password: "Str0ngP@ss" };

const clientDto = {
    clientId: "550e8400-e29b-41d4-a716-446655440000",
    email: credentials.email,
    phoneNumber: "+6281234567890",
    firstName: "John",
    lastName: "Doe",
    role: "CLIENT" as const,
};

function employeeDto(role: "ADMIN" | "SYSTEM") {
    return {
        employeeId: "550e8400-e29b-41d4-a716-446655440001",
        email: "admin@example.com",
        phoneNumber: "+6281234567891",
        firstName: "Jane",
        lastName: "Doe",
        role,
    };
}

function mount(roleMode: RoleMode) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <SessionExpiredContextProvider>
                    <CartProvider>
                        <PreReserveProvider>
                            <LoginRateLimitContextProvider>{children}</LoginRateLimitContextProvider>
                        </PreReserveProvider>
                    </CartProvider>
                </SessionExpiredContextProvider>
            </AuthProvider>
        </QueryClientProvider>
    );
    return { ...renderHook(() => useLogin(roleMode), { wrapper }), queryClient };
}

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("useLogin — client", () => {
    it("authenticates against the client endpoint and lands on the account page", async () => {
        vi.mocked(authenticateClient).mockResolvedValue({ role: "CLIENT" });
        vi.mocked(getClientAccountInfo).mockResolvedValue(clientDto);

        const { result } = mount("CLIENT");
        result.current.login(credentials);

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.clientAccount(), { replace: true }));
        expect(authenticateClient).toHaveBeenCalledWith(credentials);
        expect(authenticateEmployee).not.toHaveBeenCalled();
        expect(localStorage.getItem("authType")).toBe("CLIENT");
        expect(enqueueSnackbar).toHaveBeenCalledWith(
            "Login successful!",
            expect.objectContaining({ variant: "success" }),
        );
    });

    it("stays on the page when the caller disables navigation", async () => {
        vi.mocked(authenticateClient).mockResolvedValue({ role: "CLIENT" });
        vi.mocked(getClientAccountInfo).mockResolvedValue(clientDto);

        const { result } = mount("CLIENT");
        result.current.login({ ...credentials, shouldNavigate: false });

        await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalledWith("Login successful!", expect.anything()));
        expect(navigate).not.toHaveBeenCalled();
        expect(localStorage.getItem("authType")).toBe("CLIENT");
    });

    it("shows the server message and does not log in when credentials are rejected", async () => {
        vi.mocked(authenticateClient).mockRejectedValue(new Error("Bad credentials"));

        const { result } = mount("CLIENT");
        result.current.login(credentials);

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(enqueueSnackbar).toHaveBeenCalledWith("Bad credentials", expect.objectContaining({ variant: "error" }));
        expect(navigate).not.toHaveBeenCalled();
        expect(localStorage.getItem("authType")).toBeNull();
        expect(result.current.error?.message).toBe("Bad credentials");
    });
});

describe("useLogin — employee", () => {
    it("authenticates against the employee endpoint and lands on the role's dashboard", async () => {
        vi.mocked(authenticateEmployee).mockResolvedValue({ role: "ADMIN" });
        vi.mocked(getAdminAccountInfo).mockResolvedValue(employeeDto("ADMIN"));

        const { result } = mount("EMPLOYEE");
        result.current.login(credentials);

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.employeeAdminDashboard(), { replace: true }));
        expect(authenticateEmployee).toHaveBeenCalledWith(credentials);
        expect(authenticateClient).not.toHaveBeenCalled();
        expect(localStorage.getItem("authType")).toBe("EMPLOYEE");
    });

    it("sends an employee without a dashboard back to the employee login", async () => {
        vi.mocked(authenticateEmployee).mockResolvedValue({ role: "SYSTEM" });
        vi.mocked(getAdminAccountInfo).mockResolvedValue(employeeDto("SYSTEM"));

        const { result } = mount("EMPLOYEE");
        result.current.login(credentials);

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.employeeLogin(), { replace: true }));
    });
});

describe("useLogin — switching roles without logging out first", () => {
    /**
     * Reproduces the real page: a mounted `useInfoUser` observer watching the
     * signed-in employee while the client login runs. That observer is what
     * `invalidateQueries(["user"])` used to drag along into the new session.
     */
    async function mountSwitchingFromEmployee() {
        localStorage.setItem("authType", "EMPLOYEE");
        vi.mocked(authenticateClient).mockResolvedValue({ role: "CLIENT" });
        vi.mocked(getClientAccountInfo).mockResolvedValue(clientDto);
        vi.mocked(getAdminAccountInfo).mockResolvedValue(employeeDto("ADMIN"));

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <SessionExpiredContextProvider>
                        <CartProvider>
                            <PreReserveProvider>
                                <LoginRateLimitContextProvider>{children}</LoginRateLimitContextProvider>
                            </PreReserveProvider>
                        </CartProvider>
                    </SessionExpiredContextProvider>
                </AuthProvider>
            </QueryClientProvider>
        );

        const view = renderHook(
            () => {
                useInfoUser();
                return useLogin("CLIENT");
            },
            { wrapper },
        );

        // The employee session loads first, exactly as it would on the page.
        await waitFor(() => expect(getAdminAccountInfo).toHaveBeenCalled());
        vi.mocked(getAdminAccountInfo).mockClear();
        vi.mocked(getClientAccountInfo).mockClear();

        return { ...view, queryClient };
    }

    it("never re-asks for the previous role's info against the new session", async () => {
        const { result } = await mountSwitchingFromEmployee();

        result.current.login(credentials);
        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.clientAccount(), { replace: true }));

        // This refetch used to come back 403 and be mistaken for a dead session,
        // signing the brand-new client straight back out.
        expect(getAdminAccountInfo).not.toHaveBeenCalled();
        expect(localStorage.getItem("authType")).toBe("CLIENT");
    });

    it("asks for the new role's info exactly once", async () => {
        const { result } = await mountSwitchingFromEmployee();

        result.current.login(credentials);
        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.clientAccount(), { replace: true }));

        expect(getClientAccountInfo).toHaveBeenCalledTimes(1);
    });

    it("drops the previous role's cached account and orders", async () => {
        localStorage.setItem("authType", "EMPLOYEE");
        vi.mocked(authenticateClient).mockResolvedValue({ role: "CLIENT" });
        vi.mocked(getClientAccountInfo).mockResolvedValue(clientDto);

        const { result, queryClient } = mount("CLIENT");
        queryClient.setQueryData(["user", "EMPLOYEE"], employeeDto("ADMIN"));
        queryClient.setQueryData(["clientOrders"], [{ orderNumber: "A-1" }]);

        result.current.login(credentials);

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.clientAccount(), { replace: true }));
        expect(queryClient.getQueryData(["user", "EMPLOYEE"])).toBeUndefined();
        expect(queryClient.getQueryData(["clientOrders"])).toBeUndefined();
        expect(queryClient.getQueryData(["user", "CLIENT"])).toEqual(clientDto);
    });

    it("keeps the cache when the same role signs in again", async () => {
        localStorage.setItem("authType", "CLIENT");
        vi.mocked(authenticateClient).mockResolvedValue({ role: "CLIENT" });
        vi.mocked(getClientAccountInfo).mockResolvedValue(clientDto);

        const { result, queryClient } = mount("CLIENT");
        queryClient.setQueryData(["clientOrders"], [{ orderNumber: "A-1" }]);

        result.current.login(credentials);

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(routes.clientAccount(), { replace: true }));
        expect(queryClient.getQueryData(["clientOrders"])).toEqual([{ orderNumber: "A-1" }]);
    });
});
