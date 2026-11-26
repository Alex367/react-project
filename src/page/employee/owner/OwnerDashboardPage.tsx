import { Navigate } from "react-router-dom";
import { routes } from "@/config/routes";

/** The owner's home moved to the admin dashboard; old links and bookmarks land there instead of a dead end. */
function OwnerDashboardPage() {
    return <Navigate to={routes.employeeAdminDashboard()} replace />;
}

export default OwnerDashboardPage;
