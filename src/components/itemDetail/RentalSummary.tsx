import type { CartEntry } from "@/context/CartContext";
import Properties from "@/config/properties";
import Button from "@/components/ui/Button";
import { useConfirmedPlanContext } from "@/context/useConfirmedPlanContext";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { AiOutlineDelete } from "react-icons/ai";
import SectionLabel from "@/components/ui/SectionLabel";
import PricingUtils from "@/util/PricingUtils";

const PLAN_LABELS: Record<string, string> = {
    weekly: "Weekly",
    monthly: "Monthly",
    twoMonths: "2 Months",
    threeMonths: "3 Months",
    custom: "Custom",
};

function RentalSummary({
    cartEntries,
    clearCart,
    clearDates,
}: Readonly<{
    cartEntries: CartEntry[];
    clearCart: () => void;
    clearDates: () => void;
}>) {
    const { resetConfirmedPlan, confirmedPlanValue } = useConfirmedPlanContext();
    const { clearPreReserve } = usePreReserveActions();
    const { clearPreReservation } = useClearPreReservation();

    const subtotal = cartEntries.reduce((sum, obj) => {
        const count = obj.serialNumbers.length;
        const unitRentalCost = Number(obj.item.unitRentalCost);
        return sum + count * unitRentalCost;
    }, 0);

    const isCartEmpty = cartEntries.length === 0;

    function resetItemHandler() {
        if (cartEntries.length !== 0) {
            clearPreReservation(undefined, {
                onSuccess: () => {
                    clearPreReserve();
                    clearDates();
                    resetConfirmedPlan();
                    clearCart();
                },
            });
        } else {
            resetConfirmedPlan();
            clearDates();
        }
    }

    return (
        <div className="flex items-center justify-between gap-4 rounded-medium border border-divider bg-content2 px-5 py-4">
            <div className="flex min-h-12 flex-col items-start justify-center">
                <SectionLabel as="span">
                    {isCartEmpty ? "No items in cart" : PLAN_LABELS[confirmedPlanValue ?? ""] || "Subtotal"}
                </SectionLabel>
                {!isCartEmpty && (
                    <span className="text-lg font-bold tabular-nums text-foreground">
                        {PricingUtils.formatMoney(subtotal, Properties.location.currency || "")}
                    </span>
                )}
            </div>

            <Button
                variant="danger-ghost"
                size="sm"
                startContent={<AiOutlineDelete size={16} />}
                onPress={resetItemHandler}
            >
                Reset dates
            </Button>
        </div>
    );
}

export default RentalSummary;
