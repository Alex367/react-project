import { routes } from "@/config/routes";
import { useNavigate } from "react-router-dom";
import { LuBox, LuHouse, LuReceipt, LuSettings, LuTruck, LuWallet } from "react-icons/lu";
import type { IconType } from "react-icons";
import { useInfoUser } from "@/hooks/useInfoUser";
import { useLogout } from "@/hooks/useLogout";
import Button from "@/components/ui/Button";

interface DashboardItem {
    title: string;
    path: string;
    Icon: IconType;
    description: string;
    /** Shown to the owner only: the pages behind it call owner-only endpoints. */
    ownerOnly?: boolean;
}

function AdminDashboard() {
    const navigate = useNavigate();
    const { logout, isPending: isLoggingOut } = useLogout();
    const { data: userInfoData } = useInfoUser();
    // Unknown while the role loads, so owner tiles stay hidden rather than flash in for an admin.
    const isOwner = userInfoData?.role === "OWNER";
    // Both roles share this page, so the title names the viewer — neutrally until the role is known.
    let title = "Dashboard";
    if (userInfoData?.role) title = isOwner ? "Owner Dashboard" : "Admin Dashboard";

    const handleNavigation = (path: string) => {
        navigate(path);
    };

    const dashboardItems: DashboardItem[] = [
        {
            title: "Items",
            path: routes.employeeAdminItems(),
            Icon: LuBox,
            description: "Manage items and their instances",
        },
        {
            title: "Orders",
            path: routes.employeeAdminOrders(),
            Icon: LuReceipt,
            description: "View and manage orders",
        },
        {
            title: "Finance",
            path: routes.employeeAdminFinance(),
            Icon: LuWallet,
            description: "Revenue, expenses and unit economics",
            ownerOnly: true,
        },
        {
            title: "Couriers",
            path: routes.employeeAdminCouriers(),
            Icon: LuTruck,
            description: "Manage couriers and deliveries",
        },
        {
            title: "Settings",
            path: routes.employeeAdminSettings(),
            Icon: LuSettings,
            description: "System and account settings",
        },
        {
            title: "Home",
            path: "/",
            Icon: LuHouse,
            description: "Go to the homepage",
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                    {/* The dashboard is the employee's home, so this is where the session ends too. */}
                    <Button variant="danger-soft" size="sm" isDisabled={isLoggingOut} onPress={() => logout(undefined)}>
                        Log Out
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {dashboardItems
                        .filter((item) => !item.ownerOnly || isOwner)
                        .map(({ title, path, Icon, description }) => (
                            <button
                                key={title}
                                type="button"
                                onClick={() => handleNavigation(path)}
                                className="flex flex-col items-start gap-3 rounded-large border border-divider bg-content1 p-6
                            text-left shadow-small transition-all hover:-translate-y-0.5 hover:shadow-medium"
                            >
                                <span className="flex h-11 w-11 items-center justify-center rounded-medium bg-content2 text-foreground">
                                    <Icon aria-hidden className="h-5 w-5" />
                                </span>
                                <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                                <p className="text-sm text-foreground-500">{description}</p>
                            </button>
                        ))}
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;
