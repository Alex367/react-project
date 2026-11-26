import StripControls from "@/components/strip/StripControls";
import AdminOrdersMainContent from "@/components/adminOrders/AdminOrdersMainContent";
import BackLink from "@/components/backbutton/BackLink";
import AppButton from "@/components/ui/Button";
import { routes } from "@/config/routes";
import SearchOrders from "@/components/adminOrders/SearchOrders";
import { useNavigate } from "react-router-dom";
import { LuReceipt } from "react-icons/lu";

function AdminOrdersPage() {
    const navigate = useNavigate();

    return (
        <div className="overflow-x-auto m-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="sticky left-0 mb-6 flex items-center gap-3">
                <BackLink to={routes.employeeAdminDashboard()} label="Dashboard" />
                <h1 className="text-2xl font-semibold tracking-tight">Orders Management</h1>
            </div>
            {/* Pinned like the heading so the toolbar survives the board's horizontal scroll. */}
            <StripControls className="sticky left-0">
                <AppButton
                    size="sm"
                    variant="secondary"
                    startContent={<LuReceipt className="h-4 w-4" />}
                    onPress={() => navigate(routes.employeeAdminUnpaidOrders())}
                >
                    Unpaid orders
                </AppButton>
                <SearchOrders />
            </StripControls>
            <AdminOrdersMainContent />
        </div>
    );
}

export default AdminOrdersPage;
