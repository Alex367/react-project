import { enqueueSnackbar } from "notistack";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import Button from "@/components/ui/Button";
import PreReserveTimer from "./PreReserveTimer";

function CartHeader({ clearCart }: Readonly<{ clearCart: () => void }>) {
    const { clearPreReserve } = usePreReserveActions();
    const { clearPreReservation, isPending } = useClearPreReservation();

    return (
        <div className="order-1 lg:row-span-1 lg:order-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <PreReserveTimer />

                <Button
                    isLoading={isPending}
                    variant="danger-soft"
                    className="w-full shrink-0 sm:w-auto"
                    onPress={() => {
                        clearPreReservation(undefined, {
                            onSuccess: () => {
                                clearPreReserve();
                                clearCart();
                                enqueueSnackbar("Cart cleared", { variant: "success", autoHideDuration: 1000 });
                            },
                        });
                    }}
                >
                    Clear Cart
                </Button>
            </div>
        </div>
    );
}

export default CartHeader;
