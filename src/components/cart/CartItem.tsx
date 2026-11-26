import Carousel from "@/page/client/Carousel";
import Properties from "@/config/properties";
import Card from "@/components/ui/Card";
import AppButton from "@/components/ui/Button";
import type { CartEntry } from "@/context/CartContext";
import PricingUtils from "@/util/PricingUtils";

interface CartItemProps {
    cartEntry: CartEntry;
    handleQuantityChange: (itemName: string, newQuantity: number) => void;
    handleRemoveItem: (cartEntry: CartEntry) => void;
}

function CartItem({ cartEntry, handleQuantityChange, handleRemoveItem }: Readonly<CartItemProps>) {
    const quantity = cartEntry.serialNumbers?.length || 0;

    const price = Number(cartEntry.item.unitRentalCost);

    const availableInstances = cartEntry.item.instances.length - cartEntry.serialNumbers.length;
    const noMoreAvailable = availableInstances <= 0;

    return (
        <Card className="overflow-hidden">
            <div className="flex flex-col sm:flex-row">
                {/* Absolutely filled on sm+ so photo height follows the card, never drives it. */}
                <div className="relative h-44 w-full overflow-hidden bg-content2 sm:h-auto sm:min-h-44 sm:w-56 sm:shrink-0">
                    {cartEntry.item.files.length > 0 && (
                        <div className="h-full w-full sm:absolute sm:inset-0">
                            <Carousel orderItems={[cartEntry.item]} />
                        </div>
                    )}
                </div>

                <div className="flex w-full flex-col gap-4 p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-semibold text-foreground">{cartEntry.item.name}</h3>
                        <p className="text-base font-semibold tabular-nums text-foreground">
                            {PricingUtils.formatMoney(price, Properties.location.currency || "")}
                            <span className="ml-1 text-xs font-normal text-foreground-400">per unit</span>
                        </p>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex h-11 items-center rounded-full bg-content2 ring-1 ring-inset ring-default-200">
                            <AppButton
                                isIconOnly
                                radius="full"
                                variant="ghost"
                                onPress={() => handleQuantityChange(cartEntry.item.name, quantity - 1)}
                                aria-label="Decrease quantity"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                </svg>
                            </AppButton>

                            <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-foreground">
                                {quantity}
                            </span>

                            <AppButton
                                isIconOnly
                                radius="full"
                                variant="ghost"
                                onPress={() => handleQuantityChange(cartEntry.item.name, quantity + 1)}
                                aria-label="Increase quantity"
                                isDisabled={noMoreAvailable}
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                            </AppButton>
                        </div>

                        <AppButton
                            variant="ghost"
                            size="sm"
                            className="-mr-3 text-danger-600 hover:bg-danger-50"
                            onPress={() => handleRemoveItem(cartEntry)}
                        >
                            Remove
                        </AppButton>
                    </div>
                </div>
            </div>
        </Card>
    );
}

export default CartItem;
