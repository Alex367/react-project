import { useSnackbar } from "notistack";
import Layout from "../../components/layout/Layout";
import { useDateContext } from "@/context/useDateContext";
import CartHeader from "../../components/cart/CartHeader";
import { usePreReserveItem } from "@/hooks/usePreReserveItem";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import CartItem from "../../components/cart/CartItem";
import OrderSummary from "../../components/cart/OrderSummary";
import { useCartContext } from "@/context/useCartContext";
import { BsCart3 } from "react-icons/bs";
import { buildPreReserveItems } from "@/util/GlobalFunctions";
import type { CartEntry } from "@/context/CartContext";
import ErrorFallback from "../../components/itemDetail/ErrorFallback";

const CartPage = () => {
    const { cartEntries, setCartEntries, clearCart } = useCartContext();
    const { startDate, endDate } = useDateContext();
    const { enqueueSnackbar } = useSnackbar();

    const { preReserveItem } = usePreReserveItem();
    const { clearPreReservation } = useClearPreReservation();
    const { createPreReserve, clearPreReserve } = usePreReserveActions();

    function handleRemoveItem(cartEntry: CartEntry) {
        // Last item in whole cart
        if (cartEntries.length === 1) {
            clearPreReservation(undefined, {
                onSuccess: () => {
                    clearPreReserve();
                    clearCart();
                },
            });
            return;
        }

        const itemIndex = cartEntries.findIndex((cartItem) => cartItem.item.name === cartEntry.item.name);

        if (itemIndex === -1) return;

        const updatedCartEntries = [...cartEntries];
        updatedCartEntries.splice(itemIndex, 1);

        preReserveItem(
            { startDate: startDate!, endDate: endDate!, items: buildPreReserveItems(updatedCartEntries) },
            {
                onSuccess: (data) => {
                    createPreReserve(data!.expiresAt);
                    setCartEntries(updatedCartEntries);
                },
            },
        );
    }

    const handleQuantityChange = async (itemName: string, newQuantity: number) => {
        const entryExists = cartEntries.some((cartEntry) => cartEntry.item.name === itemName);

        if (!entryExists) {
            enqueueSnackbar("Item not found in cart", { variant: "error", autoHideDuration: 1500 });
            return;
        }

        // Last item in whole cart and need to be decreased
        if (cartEntries.length === 1 && newQuantity <= 0) {
            clearPreReservation(undefined, {
                onSuccess: () => {
                    clearPreReserve();
                    clearCart();
                },
            });
            return;
        }

        // Last instance in item, but not in whole cart
        if (newQuantity <= 0) {
            const itemIndex = cartEntries.findIndex((cartItem) => cartItem.item.name === itemName);

            if (itemIndex === -1) return;

            const updatedCartEntries = [...cartEntries];
            updatedCartEntries.splice(itemIndex, 1);

            preReserveItem(
                { startDate: startDate!, endDate: endDate!, items: buildPreReserveItems(updatedCartEntries) },
                {
                    onSuccess: (data) => {
                        createPreReserve(data!.expiresAt);
                        setCartEntries(updatedCartEntries);
                    },
                },
            );

            return;
        }

        // Ordinary increase and decrease of items; no calculations needed to update
        const updatedEntries = cartEntries.map((cartEntry) => {
            if (cartEntry.item.name !== itemName) {
                return cartEntry;
            }

            const currentCount = cartEntry.serialNumbers.length;

            if (newQuantity > currentCount) {
                const nextInstance = cartEntry.item.instances.find(
                    (instance) => !cartEntry.serialNumbers.includes(instance.serialNumber),
                );

                if (!nextInstance) return cartEntry;

                return {
                    ...cartEntry,
                    serialNumbers: [...cartEntry.serialNumbers, nextInstance.serialNumber],
                };
            }

            if (newQuantity < currentCount) {
                return {
                    ...cartEntry,
                    serialNumbers: cartEntry.serialNumbers.slice(0, newQuantity),
                };
            }

            return cartEntry;
        });

        preReserveItem(
            { startDate: startDate!, endDate: endDate!, items: buildPreReserveItems(updatedEntries) },
            {
                onSuccess: (data) => {
                    createPreReserve(data!.expiresAt);
                    setCartEntries(updatedEntries);
                },
            },
        );
    };

    return (
        <Layout displayFooter={false}>
            <div className="container mx-auto px-4 py-6 md:py-8">
                {cartEntries.length !== 0 && <h1 className="mb-6 text-2xl font-semibold tracking-tight">Your Cart</h1>}
                {cartEntries.length === 0 ? (
                    <ErrorFallback
                        title={"Your cart is empty"}
                        description={"Items you add to the cart will show up here."}
                    >
                        <BsCart3 className="h-10 w-10 text-foreground-400" />
                    </ErrorFallback>
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-flow-col lg:grid-cols-3 lg:gap-8">
                        <div className="order-2 space-y-4 lg:row-span-3 lg:col-span-2 lg:order-1">
                            {cartEntries.map((cartEntry) => (
                                <CartItem
                                    key={cartEntry.item.name}
                                    cartEntry={cartEntry}
                                    handleQuantityChange={handleQuantityChange}
                                    handleRemoveItem={handleRemoveItem}
                                />
                            ))}
                        </div>

                        <CartHeader clearCart={clearCart} />
                        <div className="order-3 lg:row-span-1 lg:order-3">
                            <OrderSummary items={cartEntries} />
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default CartPage;
