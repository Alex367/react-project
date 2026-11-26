import { useState } from "react";
import type * as api from "@/api/shared/schema";
import BackLink from "@/components/backbutton/BackLink";
import type { SelectedOrder } from "@/components/adminOrders/orderBoardTypes";
import FailedOrder from "@/components/adminOrders/FailedOrder";
import PauseOrder from "@/components/adminOrders/PauseOrder";
import ResumeOrder from "@/components/adminOrders/ResumeOrder";
import UndoOrder from "@/components/adminOrders/UndoOrder";
import { routes } from "@/config/routes";
import { useInfoUser } from "@/hooks/useInfoUser";
import AdminOrderBlockedAlert from "./AdminOrderBlockedAlert";
import AdminOrderManageMenu from "./AdminOrderManageMenu";
import {
    findCurrentProcessingEntry,
    manageMenuModel,
    orderProcessingRules,
    resumeBlockedReason,
    toSelectedOrder,
    type ManageAction,
} from "./adminOrderRules";

type ProcessingModal = Exclude<ManageAction, "delete">;

/**
 * Which order this is, with every processing action in one menu. A held or
 * failed order also gets its banner here, and the banner's Resume opens the
 * same dialog as the menu's.
 */
function AdminOrderHeader({
    order,
    history,
    canDelete,
    onDelete,
}: Readonly<{
    order: api.OrderResponseDto;
    history: api.OrderStatusHistoryResponseDto[] | null | undefined;
    canDelete: boolean;
    onDelete: () => void;
}>) {
    const { data: userInfoData } = useInfoUser();
    const isOwner = userInfoData?.role === "OWNER";

    const [openModal, setOpenModal] = useState<ProcessingModal | null>(null);
    const [selectedItems, setSelectedItems] = useState<SelectedOrder[]>([]);

    const rules = orderProcessingRules(order, isOwner);
    const closeModal = () => setOpenModal(null);

    function perform(action: ManageAction) {
        if (action === "delete") {
            onDelete();
            return;
        }
        // Undo addresses the order by number and version; the other dialogs take a selection.
        if (action !== "undo") setSelectedItems([toSelectedOrder(order)]);
        setOpenModal(action);
    }

    return (
        <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="flex min-w-0 items-center gap-3">
                    <BackLink to={routes.employeeAdminOrders()} label="Orders Management" />
                    <h1 className="min-w-0 break-words text-2xl font-semibold tracking-tight text-foreground">
                        Order {order.orderNumber}
                    </h1>
                </div>

                <AdminOrderManageMenu model={manageMenuModel(rules, isOwner, canDelete)} onAction={perform} />
            </div>

            <AdminOrderBlockedAlert
                order={order}
                entry={findCurrentProcessingEntry(order, history)}
                isResumeDisabled={rules.isResumeDisabled}
                resumeBlockedReason={resumeBlockedReason(rules)}
                onResume={() => perform("resume")}
            />

            {openModal === "pause" && (
                <PauseOrder onClose={closeModal} selectedItems={selectedItems} setSelectedItems={setSelectedItems} />
            )}
            {openModal === "fail" && (
                <FailedOrder onClose={closeModal} selectedItems={selectedItems} setSelectedItems={setSelectedItems} />
            )}
            {openModal === "resume" && (
                <ResumeOrder onClose={closeModal} selectedItems={selectedItems} setSelectedItems={setSelectedItems} />
            )}
            {openModal === "undo" && (
                <UndoOrder onClose={closeModal} orderNumber={order.orderNumber} expectedVersion={order.version} />
            )}
        </>
    );
}

export default AdminOrderHeader;
