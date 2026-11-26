import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminDashboardPage from "@/page/employee/admin/AdminDashboardPage";
import OwnerDashboardPage from "@/page/employee/owner/OwnerDashboardPage";
import { routes } from "@/config/routes";

const { userState, logout } = vi.hoisted(() => ({
    userState: { data: undefined as { role: string } | undefined },
    logout: vi.fn(),
}));

vi.mock("@/hooks/useInfoUser", () => ({
    useInfoUser: () => ({ data: userState.data, isPending: userState.data === undefined }),
}));
vi.mock("@/hooks/useLogout", () => ({
    useLogout: () => ({ logout, isPending: false }),
}));

function renderDashboard(role: string | undefined) {
    userState.data = role ? { role } : undefined;
    return render(
        <MemoryRouter>
            <AdminDashboardPage />
        </MemoryRouter>,
    );
}

afterEach(cleanup);

describe("AdminDashboardPage", () => {
    it("offers the owner the Finance tile and names the page after them", () => {
        renderDashboard("OWNER");

        expect(screen.getByRole("heading", { level: 2, name: "Finance" })).toBeTruthy();
        expect(screen.getByRole("heading", { level: 1, name: "Owner Dashboard" })).toBeTruthy();
    });

    it("keeps the Finance tile away from an admin", () => {
        renderDashboard("ADMIN");

        expect(screen.queryByRole("heading", { level: 2, name: "Finance" })).toBeNull();
        expect(screen.getByRole("heading", { level: 2, name: "Orders" })).toBeTruthy();
        expect(screen.getByRole("heading", { level: 1, name: "Admin Dashboard" })).toBeTruthy();
    });

    it("lets the employee log out from their home page", () => {
        renderDashboard("ADMIN");

        fireEvent.click(screen.getByRole("button", { name: "Log Out" }));

        expect(logout).toHaveBeenCalledTimes(1);
    });

    it("stays neutral while the role is still loading", () => {
        renderDashboard(undefined);

        expect(screen.queryByRole("heading", { level: 2, name: "Finance" })).toBeNull();
        expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeTruthy();
    });
});

describe("OwnerDashboardPage", () => {
    it("sends old owner links on to the admin dashboard", () => {
        render(
            <MemoryRouter initialEntries={[routes.employeeOwnerDashboard()]}>
                <Routes>
                    <Route path={routes.employeeOwnerDashboard()} element={<OwnerDashboardPage />} />
                    <Route path={routes.employeeAdminDashboard()} element={<p>Admin dashboard</p>} />
                </Routes>
            </MemoryRouter>,
        );

        expect(screen.getByText("Admin dashboard")).toBeTruthy();
    });
});
