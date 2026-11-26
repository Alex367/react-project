import { describe, expect, it } from "vitest";
import { getEmployeeHomeByRole, routePatterns, routes } from "@/config/routes";

describe("routes", () => {
    it("returns static paths untouched", () => {
        expect(routes.cart()).toBe("/cart");
        expect(routes.employeeAdminSettings()).toBe("/employee/admin/settings");
    });

    it("fills parameters declared in the pattern", () => {
        expect(routes.itemDetail({ name: "drill" })).toBe("/item/detail/drill");
        expect(routes.employeeAdminOrderDetail({ orderNumber: "A-17" })).toBe("/employee/admin/order/detail/A-17");
    });

    it("escapes values so slashes and spaces cannot break out of the segment", () => {
        expect(routes.itemDetail({ name: "a/b c" })).toBe("/item/detail/a%2Fb%20c");
    });

    it("leaves no ':param' placeholders behind", () => {
        for (const [name, pattern] of Object.entries(routePatterns)) {
            if (!pattern.includes(":")) continue;
            const builder = routes[name as keyof typeof routes] as (p: Record<string, string>) => string;
            const params = Object.fromEntries([...pattern.matchAll(/:([A-Za-z0-9_]+)/g)].map((m) => [m[1], "x"]));
            expect(builder(params)).not.toContain(":");
        }
    });
});

describe("getEmployeeHomeByRole", () => {
    it("sends an admin to the admin dashboard", () => {
        expect(getEmployeeHomeByRole("ADMIN")).toBe(routes.employeeAdminDashboard());
    });

    it("sends an owner to the admin dashboard, where the owner tools live", () => {
        expect(getEmployeeHomeByRole("OWNER")).toBe(routes.employeeAdminDashboard());
    });

    it("sends a courier to the courier dashboard", () => {
        expect(getEmployeeHomeByRole("COURIER")).toBe(routes.employeeCourierDashboard());
    });

    it("sends a role without an employee dashboard back to the login page", () => {
        expect(getEmployeeHomeByRole("SYSTEM")).toBe(routes.employeeLogin());
        expect(getEmployeeHomeByRole("CLIENT")).toBe(routes.employeeLogin());
    });

    it("sends an unknown role back to the login page", () => {
        expect(getEmployeeHomeByRole(undefined)).toBe(routes.employeeLogin());
    });
});
