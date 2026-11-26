/**
 * Single source of truth for application routes.
 */
const patterns = {
    home: "/",
    itemDetail: "/item/detail/:name",
    cart: "/cart",
    support: "/support",
    error: "/error",

    // Employee
    employeeLogin: "/employee/login",

    // Client
    clientAccount: "/client/account",
    clientCheckout: "/client/checkout",
    clientOrder: "/client/order/:name",

    // Admin
    employeeAdminDashboard: "/employee/admin/dashboard",
    employeeAdminItems: "/employee/admin/items",
    employeeAdminItemDetail: "/employee/admin/item/detail/:name",
    employeeAdminOrders: "/employee/admin/orders",
    employeeAdminUnpaidOrders: "/employee/admin/orders/unpaid",
    employeeAdminOrderDetail: "/employee/admin/order/detail/:orderNumber",
    employeeAdminCouriers: "/employee/admin/couriers",
    employeeAdminSettings: "/employee/admin/settings",
    employeeAdminFinance: "/employee/admin/finance",

    // Owner
    employeeOwnerDashboard: "/employee/owner/dashboard",

    // Courier
    employeeCourierDashboard: "/employee/courier/dashboard",
} as const;

export type RouteName = keyof typeof patterns;

/** Extracts ":param" names out of a route pattern at the type level. */
type ParamNames<P extends string> = P extends `${string}:${infer Param}/${infer Rest}`
    ? Param | ParamNames<Rest>
    : P extends `${string}:${infer Param}`
      ? Param
      : never;

type ParamsOf<P extends string> = [ParamNames<P>] extends [never]
    ? []
    : [params: Record<ParamNames<P>, string | number>];

type RouteBuilders = {
    [K in RouteName]: (...args: ParamsOf<(typeof patterns)[K]>) => string;
};

function fill(pattern: string, params?: Record<string, string | number>): string {
    if (!params) return pattern;
    return pattern.replace(/:(\w+)/g, (_, key: string) => encodeURIComponent(String(params[key])));
}

export const routes = Object.fromEntries(
    Object.entries(patterns).map(([name, pattern]) => [
        name,
        (params?: Record<string, string | number>) => fill(pattern, params),
    ]),
) as RouteBuilders;

export { patterns as routePatterns };

export function getEmployeeHomeByRole(role: string | undefined): string {
    switch (role) {
        case "ADMIN":
            return routes.employeeAdminDashboard();
        // The owner works from the admin dashboard, which carries the owner-only tiles too.
        case "OWNER":
            return routes.employeeAdminDashboard();
        case "COURIER":
            return routes.employeeCourierDashboard();
        default:
            return routes.employeeLogin();
    }
}
