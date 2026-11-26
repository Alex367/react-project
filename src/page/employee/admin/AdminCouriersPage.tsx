import { routes } from "@/config/routes";
import { useEffect } from "react";
import { LuTruck } from "react-icons/lu";
import Card from "@/components/ui/Card";
import BackLink from "@/components/backbutton/BackLink";

export default function AdminCouriersPage() {
    useEffect(() => {
        document.title = "Admin Couriers | Equiply";
    }, []);

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-8">
                <div className="mb-6 flex items-center gap-3">
                    <BackLink to={routes.employeeAdminDashboard()} label="Dashboard" />
                    <h1 className="text-2xl font-semibold tracking-tight">Couriers</h1>
                </div>
                <Card>
                    <div className="flex flex-col items-center justify-center p-8 text-center sm:p-12">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-content2 text-foreground-400">
                            <LuTruck aria-hidden className="h-7 w-7" />
                        </span>
                        <h3 className="mt-4 text-lg font-semibold text-foreground">Coming Soon</h3>
                        <p className="mt-1 max-w-md text-sm text-foreground-500">
                            The couriers management system is currently under development.
                        </p>
                        <p className="mt-1 max-w-md text-sm text-foreground-500">
                            This feature will allow you to manage couriers and track deliveries.
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}
