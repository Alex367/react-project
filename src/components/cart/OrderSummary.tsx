import { routes } from "@/config/routes";
import { Divider } from "@heroui/react";
import Properties from "@/config/properties";
import { useNavigate } from "react-router-dom";
import SummaryField from "../summaryCard/SummaryField";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import type { CartEntry } from "@/context/CartContext";
import PricingUtils from "@/util/PricingUtils";

function OrderSummary({ items }: Readonly<{ items: CartEntry[] }>) {
    const navigate = useNavigate();

    const totalItemCount = items.reduce((acc, cartItem) => acc + (cartItem.serialNumbers?.length || 0), 0);

    const subtotal = items.reduce((sum, obj) => {
        const count = obj.serialNumbers.length;
        const unitRentalCost = Number(obj.item.unitRentalCost);
        return sum + count * unitRentalCost;
    }, 0);

    return (
        <Card className="lg:sticky lg:top-24">
            <div className="flex flex-col gap-5 p-5 sm:p-6">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Order Summary</h2>

                <div className="flex flex-col gap-3">
                    <SummaryField title={"Items:"}>{totalItemCount}</SummaryField>

                    <Divider />

                    <SummaryField title={"Subtotal:"} bold={true}>
                        {PricingUtils.formatMoney(subtotal, Properties.location.currency || "")}
                    </SummaryField>
                </div>

                <div className="flex flex-col items-stretch gap-3 pt-2">
                    <Button size="lg" onPress={() => navigate(routes.clientCheckout())}>
                        Checkout
                    </Button>

                    <Button size="lg" variant="secondary" onPress={() => navigate(routes.home())}>
                        Continue Shopping
                    </Button>
                </div>
            </div>
        </Card>
    );
}

export default OrderSummary;
