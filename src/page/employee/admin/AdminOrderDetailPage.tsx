import { routes } from "@/config/routes";
import React, { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner, useDisclosure } from "@heroui/react";
import CommonUtils from "../../../util/CommonUtils";
import OrderStatusEnum from "../../../enum/OrderStatusEnum";
import AdminOrderFinance from "@/components/adminOrderDetail/AdminOrderFinance";
import AdminOrderList from "@/components/adminOrderDetail/AdminOrderList";
import AdminOrderInfo from "@/components/adminOrderDetail/AdminOrderInfo";
import AdminOrderDeleteModal from "@/components/adminOrderDetail/AdminOrderDeleteModal";
import { useGetOrderInfo } from "@/hooks/useGetOrderInfo";
import ErrorFallback from "@/components/itemDetail/ErrorFallback";
import { TbAlertTriangle } from "react-icons/tb";
import { useDeleteOrders } from "@/hooks/useDeleteOrders";
import { useGetOrderHistory } from "@/hooks/useGetOrderHistory";
import AdminOrderHeader from "@/components/adminOrderDetail/AdminOrderHeader";
import AdminOrderRecords from "@/components/adminOrderDetail/AdminOrderRecords";

const LoadingSpinner = React.memo(() => (
    <div className="flex h-screen items-center justify-center">
        <Spinner color="primary" size="lg" aria-label="Loading" />
    </div>
));

const AdminOrderDetailPage = () => {
    const { isOpen: isDeleteModalOpen, onOpen: onDeleteModalOpen, onClose: onDeleteModalClose } = useDisclosure();
    const { orderNumber } = useParams();
    const navigate = useNavigate();
    const { adminDeleteOrderAsync, isPending } = useDeleteOrders();
    const { orderHistoryData, isPending: isHistoryLoading } = useGetOrderHistory({
        orderNumber: orderNumber ?? "",
    });

    const {
        adminOrderData,
        isPending: isLoading,
        isError,
        refetch,
    } = useGetOrderInfo({ orderNumber: orderNumber ?? "" });

    const canDeleteOrder = useCallback((orderStatus: string | undefined) => {
        if (!orderStatus) return false;
        const standardizedStatus = CommonUtils.getStandardizedOrderStatus(orderStatus);
        const res =
            standardizedStatus === OrderStatusEnum.CANCELLED || standardizedStatus === OrderStatusEnum.COMPLETED;
        return res;
    }, []);

    function confirmDeleteOrder() {
        if (!orderNumber) return;

        adminDeleteOrderAsync(
            { selectedItems: [{ orderId: orderNumber, orderVersion: undefined }] },
            {
                onSuccess: () => {
                    onDeleteModalClose();
                    navigate(routes.employeeAdminOrders());
                },
            },
        );
    }

    if (isLoading) {
        return <LoadingSpinner />;
    }

    if (isError || !adminOrderData) {
        return (
            <div className="py-8">
                <ErrorFallback
                    description={"We couldn't load this order"}
                    navigateToText={"Try again"}
                    onRetry={() => refetch()}
                >
                    <TbAlertTriangle className="h-10 w-10 text-foreground-400" />
                </ErrorFallback>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <AdminOrderHeader
                order={adminOrderData}
                history={orderHistoryData}
                canDelete={canDeleteOrder(adminOrderData.status)}
                onDelete={onDeleteModalOpen}
            />

            {/* Explicit grid placement keeps the DOM in phone reading order — money first, then the
                reference facts — while on large screens those facts stay beside the work in a sticky rail. */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start lg:gap-8">
                <div className="lg:col-span-2">
                    <AdminOrderFinance orderNumber={adminOrderData.orderNumber} orderStatus={adminOrderData.status} />
                </div>
                <aside className="lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:self-stretch">
                    <div className="lg:sticky lg:top-6">
                        <AdminOrderInfo order={adminOrderData} />
                    </div>
                </aside>
                <div className="lg:col-span-2 lg:col-start-1">
                    <AdminOrderList order={adminOrderData} />
                </div>
                <div className="lg:col-span-2 lg:col-start-1">
                    <AdminOrderRecords
                        orderNumber={adminOrderData.orderNumber}
                        history={orderHistoryData}
                        isHistoryPending={isHistoryLoading}
                    />
                </div>
            </div>

            <AdminOrderDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={onDeleteModalClose}
                orderNumber={adminOrderData.orderNumber}
                onConfirmDelete={confirmDeleteOrder}
                isLoading={isPending}
            />
        </div>
    );
};

export default React.memo(AdminOrderDetailPage);
