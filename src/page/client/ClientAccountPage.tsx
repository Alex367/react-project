import type * as api from "@/api/shared/schema";
import { Spinner } from "@heroui/react";
import Layout from "@/components/layout/Layout";
import { useInfoUser } from "@/hooks/useInfoUser";
import ClientAccountPersonalInfo from "./ClientAccountPersonalInfo";
import ClientAccountOrderList from "./ClientAccountOrderList";
import AccountSidebar from "./AccountSidebar";
import { useClientOrders } from "@/hooks/useClientOrders";
import Alert from "@/components/ui/Alert";

const ClientAccountPage = () => {
    const { data: userInfoData, isPending } = useInfoUser();

    const { isPending: clientOrdersPending, clientOrdersData, isError, error } = useClientOrders();

    if (isPending || clientOrdersPending) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spinner size="lg" color="primary" />
            </div>
        );
    }

    return (
        <Layout displayFooter={false}>
            <div className="container mx-auto px-4 py-6 md:py-8">
                <h1 className="mb-6 text-2xl font-semibold tracking-tight">Account</h1>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="order-2 space-y-6 md:order-1 md:col-span-2">
                        <ClientAccountPersonalInfo clientInfo={userInfoData as api.ClientResponseDto | undefined} />
                        {isError ? (
                            <Alert tone="danger" title="Couldn't load your orders">
                                {error?.message || "Failed to fetch items."}
                            </Alert>
                        ) : (
                            <ClientAccountOrderList orders={clientOrdersData} />
                        )}
                    </div>

                    <div className="order-1 md:order-2 md:col-span-1">
                        <AccountSidebar />
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ClientAccountPage;
