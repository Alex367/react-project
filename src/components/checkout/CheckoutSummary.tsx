import { routes } from "@/config/routes";
import type * as api from "@/api/shared/schema";
import type { CartEntry, GeoLocation } from "@/context/CartContext";
import { Divider } from "@heroui/react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Properties from "@/config/properties";
import { useNavigate } from "react-router-dom";
import { useDateContext } from "@/context/useDateContext";
import { formatDate } from "@/util/DateTimeUtils";
import { usePlaceClientOrder } from "@/hooks/usePlaceClientOrder";
import { enqueueSnackbar } from "notistack";
import { buildPreReserveItems } from "@/util/GlobalFunctions";
import { useQueryClient } from "@tanstack/react-query";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import SummaryField from "../summaryCard/SummaryField";
import { useConfirmedPlanContext } from "@/context/useConfirmedPlanContext";
import PricingUtils from "@/util/PricingUtils";

interface CheckoutSummaryProps {
    isCheckoutReady: boolean;
    cartEntries: CartEntry[];
    selectedLocation: GeoLocation | null;
    clearCart: () => void;
    deliveryCostData: api.DeliveryCostCalculationResponseDto;
}

function CheckoutSummary({
    isCheckoutReady,
    cartEntries,
    selectedLocation,
    clearCart,
    deliveryCostData,
}: Readonly<CheckoutSummaryProps>) {
    const navigate = useNavigate();
    const { startDate, endDate, clearDates } = useDateContext();
    const { placeClientOrder, isPending } = usePlaceClientOrder();
    const queryClient = useQueryClient();
    const { clearPreReserve } = usePreReserveActions();
    const { resetConfirmedPlan } = useConfirmedPlanContext();

    const securityDeposit = cartEntries.reduce((sum, obj) => {
        const count = obj.serialNumbers.length;
        const unitSecurityDeposit = Number(obj.item.unitSecurityDeposit);
        return sum + count * unitSecurityDeposit;
    }, 0);

    const subtotal = cartEntries.reduce((sum, obj) => {
        const count = obj.serialNumbers.length;
        const unitRentalCost = Number(obj.item.unitRentalCost);
        return sum + count * unitRentalCost;
    }, 0);

    const totalPrice = securityDeposit + subtotal + Number(deliveryCostData.totalDeliveryCost);

    function placeOrderHandler() {
        const deliveryInfo = { priorityDelivery: false };

        const items = buildPreReserveItems(cartEntries);

        const latlng = `${selectedLocation!.lat.toFixed(6)}, ${selectedLocation!.lng.toFixed(6)}`;

        placeClientOrder(
            { startDate: startDate!, endDate: endDate!, latlng, paymentMethod: "CASH", deliveryInfo, items },
            {
                onSuccess: async () => {
                    await queryClient.invalidateQueries({
                        queryKey: ["clientOrders"],
                    });

                    await queryClient.invalidateQueries({
                        queryKey: ["user", "CLIENT"],
                    });

                    clearCart();
                    clearDates();
                    clearPreReserve();
                    resetConfirmedPlan();

                    navigate(routes.clientAccount());

                    enqueueSnackbar("Order is created", {
                        variant: "success",
                        autoHideDuration: 1000,
                    });
                },
            },
        );
    }

    return (
        <div className="order-3 lg:row-span-1 lg:order-3">
            <Card className="lg:sticky lg:top-24">
                <div className="flex flex-col gap-5 p-5 sm:p-6">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">Checkout Summary</h2>
                    <div className="flex flex-col gap-3 text-sm">
                        <SummaryField title={"Rental period:"}>
                            {formatDate(startDate!)} - {formatDate(endDate!)}
                        </SummaryField>

                        <SummaryField title={"Delivery cost:"}>
                            {PricingUtils.formatMoney(
                                Number(deliveryCostData.deliveryCost ?? 0),
                                Properties.location.currency || "",
                            )}
                        </SummaryField>

                        <SummaryField title={"Installation cost:"}>
                            {PricingUtils.formatMoney(
                                Number(deliveryCostData.totalInstallationCost ?? 0),
                                Properties.location.currency || "",
                            )}
                        </SummaryField>

                        <SummaryField title={"Security deposit:"}>
                            {PricingUtils.formatMoney(securityDeposit, Properties.location.currency || "")}
                        </SummaryField>

                        <SummaryField title={"Subtotal:"}>
                            {PricingUtils.formatMoney(subtotal, Properties.location.currency || "")}
                        </SummaryField>

                        <Divider />

                        <SummaryField title={"Total:"} bold={true}>
                            {PricingUtils.formatMoney(totalPrice, Properties.location.currency || "")}
                        </SummaryField>
                    </div>

                    <div className="flex flex-col items-stretch gap-3 pt-2">
                        <Button
                            isDisabled={!isCheckoutReady}
                            size="lg"
                            isLoading={isPending}
                            onPress={placeOrderHandler}
                        >
                            Place an order
                        </Button>

                        <Button variant="secondary" onPress={() => navigate(routes.cart())}>
                            Back to cart
                        </Button>
                        <p className="mt-2 text-center text-xs text-foreground-400">
                            By placing your order you agree to our terms and security deposit policy.
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}

export default CheckoutSummary;
