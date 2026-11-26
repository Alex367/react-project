import { useDeliveryTariff } from "@/hooks/useDeliveryTariff";
import { Card, CardBody, Spinner } from "@heroui/react";
import { TbTruckDelivery } from "react-icons/tb";
import type * as api from "@/api/shared/schema";
import AdminSettingsDeliveryTariffItem from "./AdminSettingsDeliveryTariffItem";
import { useDeleteDeliveryTariff } from "@/hooks/useDeleteDeliveryTariff";
import { useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { useCreateDeliveryTariff } from "@/hooks/useCreateDeliveryTariff";
import Alert from "@/components/ui/Alert";

const DELIVERY_TARIFFS = ["SMALL", "MEDIUM", "LARGE"] as const;

function AdminSettingsDeliveryTariff() {
    const { isPending: isLoading, deliveryTariffData, isError } = useDeliveryTariff();
    const { deleteDeliveryTariff } = useDeleteDeliveryTariff();
    const { createDeliveryTariff } = useCreateDeliveryTariff();
    const queryClient = useQueryClient();

    const tariffs = (deliveryTariffData ?? []) as api.DeliveryTariffPricingResponseDto[];

    if (isLoading) {
        return (
            <Card className="shadow-small border border-divider">
                <CardBody className="h-96 flex items-center justify-center">
                    <Spinner color="primary" size="md" label="Loading delivery tariff..." />
                </CardBody>
            </Card>
        );
    }

    function onDeleteHandler(deliveryTariff: string, currencyValue: string) {
        deleteDeliveryTariff(
            {
                deliveryTariff: deliveryTariff as api.DeliveryTariffEnum,
                currency: currencyValue as api.CurrencyEnum,
            },
            {
                onSuccess: async () => {
                    enqueueSnackbar("Deleted successfully", { variant: "success", autoHideDuration: 1000 });
                    await queryClient.invalidateQueries({
                        queryKey: ["deliveryTariff"],
                    });
                },
            },
        );
    }

    function onSaveHandler({
        deliveryTariff,
        currency: currencyValue,
        price,
    }: {
        deliveryTariff: string;
        currency: string;
        price: string;
    }) {
        createDeliveryTariff(
            {
                deliveryTariff: deliveryTariff as api.DeliveryTariffEnum,
                currency: currencyValue as api.CurrencyEnum,
                price,
            },
            {
                onSuccess: async () => {
                    enqueueSnackbar("Tariff created.", { variant: "success", autoHideDuration: 1000 });
                    await queryClient.invalidateQueries({
                        queryKey: ["deliveryTariff"],
                    });
                },
            },
        );
    }

    return (
        <Card className="shadow-small border border-divider overflow-hidden">
            <div className="px-6 py-5 border-b border-divider bg-content2">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-medium bg-content3 text-foreground shrink-0">
                        <TbTruckDelivery className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold">Delivery Tariff</h2>
                        <p className="text-xs tracking-wider text-default-500">
                            Tariff will be visible to a client while placing an order
                        </p>
                    </div>
                </div>
            </div>

            <CardBody className="p-6">
                {isError ? (
                    <Alert tone="danger">Failed to fetch the delivery tariff. Please try again later.</Alert>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {DELIVERY_TARIFFS.map((deliveryTariff) => {
                            const tariff = tariffs.find((item) => item.deliveryTariff === deliveryTariff);

                            return (
                                <AdminSettingsDeliveryTariffItem
                                    key={`${deliveryTariff}-${tariff?.currency ?? ""}-${tariff?.price ?? ""}`}
                                    deliveryTariff={deliveryTariff}
                                    currency={tariff?.currency ?? ""}
                                    price={tariff?.price ?? ""}
                                    onDelete={onDeleteHandler}
                                    onSave={onSaveHandler}
                                />
                            );
                        })}
                    </div>
                )}
            </CardBody>
        </Card>
    );
}

export default AdminSettingsDeliveryTariff;
