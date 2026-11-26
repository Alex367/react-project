import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { routes } from "@/config/routes";
import Layout from "@/components/layout/Layout";
import ClientOrderProgress from "@/components/clientOrderDetail/ClientOrderProgress";
import ClientOrderLocation from "@/components/clientOrderDetail/ClientOrderLocation";
import ClientOrderDetails from "@/components/clientOrderDetail/ClientOrderDetails";
import ClientOrderList from "@/components/clientOrderDetail/ClientOrderList";
import { useClientOrderDetails } from "@/hooks/useClientOrderDetails";
import LoadingSpinner from "@/components/itemDetail/LoadingSpinner";
import ErrorFallback from "@/components/itemDetail/ErrorFallback";
import { TbAlertTriangle } from "react-icons/tb";

function ClientOrderPage() {
    const { name } = useParams();
    const { isPending: isLoading, clientOrderInfo, isError } = useClientOrderDetails();

    let pageContent: ReactNode;
    if (isLoading) {
        pageContent = <LoadingSpinner />;
    } else if (isError) {
        pageContent = (
            <div className="py-8">
                <ErrorFallback
                    description={"We couldn't load this order"}
                    navigateTo={routes.clientAccount()}
                    navigateToText={"Back to account"}
                >
                    <TbAlertTriangle className="h-10 w-10 text-foreground-400" />
                </ErrorFallback>
            </div>
        );
    } else {
        pageContent = (
            <div className="container mx-auto px-4 py-6 md:py-8">
                <h1 className="mb-6 text-2xl font-semibold tracking-tight">{name}</h1>
                <div className="space-y-6">
                    <ClientOrderProgress
                        status={clientOrderInfo!.status}
                        isCancelled={clientOrderInfo!.status?.toUpperCase() === "CANCELLED"}
                    />

                    <ClientOrderDetails order={clientOrderInfo!} />

                    {clientOrderInfo!.status?.toUpperCase() !== "CANCELLED" && (
                        <ClientOrderLocation
                            latlng={clientOrderInfo!.latlng}
                            orderNumber={clientOrderInfo!.orderNumber}
                            status={clientOrderInfo!.status}
                            orderStartDate={clientOrderInfo!.startDate}
                        />
                    )}

                    <ClientOrderList order={clientOrderInfo!} />
                </div>
            </div>
        );
    }

    return <Layout displayFooter={false}>{pageContent}</Layout>;
}

export default ClientOrderPage;
