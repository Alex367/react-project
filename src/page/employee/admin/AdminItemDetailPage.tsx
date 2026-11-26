import type { ReactNode } from "react";
import { routes } from "@/config/routes";
import { useParams } from "react-router-dom";
import { useItemInfo } from "@/hooks/useItemInfo";
import ErrorFallback from "@/components/itemDetail/ErrorFallback";
import { TbAlertTriangle } from "react-icons/tb";
import LoadingSpinner from "@/components/itemDetail/LoadingSpinner";
import StripControls from "@/components/strip/StripControls";
import UpdateItem from "@/components/adminItemDetail/UpdateItem";
import DeleteItem from "@/components/adminItemDetail/DeleteItem";
import BackLink from "@/components/backbutton/BackLink";
import AdminItemDetailMainContent from "@/components/adminItemDetail/AdminItemDetailMainContent";
import AdminItemAnalytics from "@/components/adminItemDetail/AdminItemAnalytics";

function AdminItemDetailPage() {
    const { name } = useParams();

    const {
        isPending: isLoading,
        itemInfo: itemData,
        isError,
    } = useItemInfo({
        itemName: name,
    });

    let pageContent: ReactNode;
    if (isLoading) {
        pageContent = <LoadingSpinner />;
    } else if (isError) {
        pageContent = (
            <div className="py-8">
                <ErrorFallback
                    description={"We couldn't load this item"}
                    navigateTo={routes.employeeAdminItems()}
                    navigateToText={"Return to Items Management"}
                >
                    <TbAlertTriangle className="h-10 w-10 text-foreground-400" />
                </ErrorFallback>
            </div>
        );
    } else {
        pageContent = (
            <>
                <div className="mb-6 flex items-center gap-3">
                    <BackLink to={routes.employeeAdminItems()} label="Items Management" />
                    <h1 className="text-2xl font-semibold tracking-tight">Item Details</h1>
                </div>
                <StripControls>
                    <UpdateItem itemData={itemData!} />
                    <DeleteItem itemName={itemData!.name} />
                </StripControls>
                <AdminItemDetailMainContent itemData={itemData!} />
                <AdminItemAnalytics itemData={itemData!} />
            </>
        );
    }

    return <div className="container mx-auto px-4 py-6 md:py-8">{pageContent}</div>;
}

export default AdminItemDetailPage;
