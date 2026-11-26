import { Navigate, Outlet } from "react-router-dom";
import { routes } from "@/config/routes";
import { Spinner } from "@heroui/react";
import { useInfoUser } from "@/hooks/useInfoUser";
import { useAuthContext } from "@/context/useAuthContext";

function ProtectedRoute({ allowedRoles }: Readonly<{ allowedRoles: string[] }>) {
    const { authType } = useAuthContext();
    const { data: userInfoData, isPending } = useInfoUser();

    // A rejected session clears `authType` (see useInfoUser), so this also covers
    // the 401/expired case. A transient failure (429, 5xx) leaves `authType` and
    // the last-known `userInfoData` in place, so the user keeps their page.
    if (!authType) {
        return <Navigate to={routes.home()} replace />;
    }

    if (isPending) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spinner size="lg" color="primary" />
            </div>
        );
    }

    if (!userInfoData) {
        return <Navigate to={routes.home()} replace />;
    }

    if (!allowedRoles.includes(userInfoData.role)) {
        return <Navigate to={routes.home()} replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
