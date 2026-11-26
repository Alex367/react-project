import type * as api from "@/api/shared/schema";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { useSnackbar } from "notistack";
import Layout from "../../components/layout/Layout";
import { useDateContext } from "@/context/useDateContext";
import { useAuthContext } from "@/context/useAuthContext";
import { useInfoUser } from "@/hooks/useInfoUser";
import LoginModal from "../../components/auth/LoginModal";
import RegistrationModal from "../../components/auth/RegistrationModal";
import { usePreReserveItem } from "@/hooks/usePreReserveItem";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { useCartContext } from "@/context/useCartContext";
import { buildPreReserveItems, toCartItem, transformItemCartObject } from "@/util/GlobalFunctions";
import { useItemInfo } from "@/hooks/useItemInfo";
import { useQueryClient } from "@tanstack/react-query";
import ErrorFallback from "../../components/itemDetail/ErrorFallback";
import LoadingSpinner from "../../components/itemDetail/LoadingSpinner";
import ItemDetailImage from "../../components/itemDetail/ItemDetailImage";
import { useCalculateRentalCost } from "@/hooks/useCalculateRentalCost";
import { TbAlertTriangle } from "react-icons/tb";
import PricingModal from "../../components/itemDetail/PricingModal";
import PricingItems from "../../components/itemDetail/PricingItems";
import RentalSummary from "../../components/itemDetail/RentalSummary";
import SectionLabel from "@/components/ui/SectionLabel";

function getAvailabilityLabel(instanceCount: number): string {
    if (instanceCount === 0) return "Out of stock";
    if (instanceCount === 1) return "1 available";
    return `${instanceCount} available`;
}

function getRentButtonLabel(datesSelected: boolean, instanceCount: number, canRent: boolean): string {
    if (!datesSelected) return "Proceed to checkout";
    if (instanceCount === 0) return "Out of stock";
    if (!canRent) return "Sign in to add item";
    return "Add to Cart";
}

const ItemDetailPage = () => {
    const { name } = useParams();

    const { enqueueSnackbar } = useSnackbar();
    const [isOpenLogin, setIsOpenLogin] = useState(false);
    const [isOpenRegistration, setIsOpenRegistration] = useState(false);
    const [isOpenPricing, setIsOpenPricing] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

    const { preReserveItem } = usePreReserveItem();

    const { addToCart, cartEntries, clearCart } = useCartContext();
    const { startDate, endDate, datesSelected, clearDates } = useDateContext();

    const { authType } = useAuthContext();
    const { data: userInfoData } = useInfoUser();

    const isAuthenticated = !!userInfoData;

    const { createPreReserve } = usePreReserveActions();
    const queryClient = useQueryClient();
    const { clientCalculateRentalCost } = useCalculateRentalCost();

    const {
        isPending: isLoading,
        itemInfo: itemData,
        isError,
        error,
    } = useItemInfo({
        itemName: name,
    });

    useEffect(() => {
        if (isError) {
            enqueueSnackbar(error?.message || "Failed to fetch items.", {
                variant: "error",
                autoHideDuration: 1500,
            });
        }
    }, [isError, error, enqueueSnackbar]);

    // One guard for the whole page: past this point itemData is present,
    // so the JSX and handlers below need no non-null assertions.
    if (isLoading) {
        return (
            <Layout className="min-h-screen bg-background flex flex-col">
                <LoadingSpinner />
            </Layout>
        );
    }

    if (isError || !itemData) {
        return (
            <Layout className="min-h-screen bg-background flex flex-col">
                <div className="py-8">
                    <ErrorFallback description={"We couldn't load this item"}>
                        <TbAlertTriangle className="h-10 w-10 text-foreground-400" />
                    </ErrorFallback>
                </div>
            </Layout>
        );
    }

    const handleRentClick = () => {
        // Align cart data with Pre-reservation structure
        const cartToPreReserve = buildPreReserveItems(cartEntries);
        const existingItemIndex = cartToPreReserve.findIndex((cartItem) => cartItem.itemName === itemData.name);

        let updatedItems: api.OrderItemRequestDto[];

        // If it's a new item
        if (existingItemIndex === -1) {
            // Add new item to a cart
            updatedItems = [
                ...cartToPreReserve,
                {
                    itemName: itemData.name,
                    instancesSerialNumbers: [itemData.instances![0].serialNumber],
                },
            ];

            const calculateRentalCostItems = updatedItems.map(({ itemName, instancesSerialNumbers }) => ({
                itemName,
                quantity: instancesSerialNumbers.length,
            }));

            clientCalculateRentalCost(
                { startDate: startDate!, endDate: endDate!, items: calculateRentalCostItems },
                {
                    onSuccess: (costResponseData) => {
                        const newCartData = transformItemCartObject(itemData, costResponseData!);

                        preReserveItem(
                            {
                                startDate: startDate!,
                                endDate: endDate!,
                                items: updatedItems,
                            },
                            {
                                onSuccess: async (data) => {
                                    createPreReserve(data!.expiresAt);
                                    addToCart(newCartData);
                                    await queryClient.invalidateQueries({
                                        queryKey: ["itemInfo"],
                                    });
                                    enqueueSnackbar("Item added to cart", {
                                        variant: "success",
                                        autoHideDuration: 1000,
                                    });
                                },
                            },
                        );
                    },
                },
            );
        } else {
            let serialNumberToAdd = null;
            // Find available instance
            for (const element of itemData.instances!) {
                const instance = element;

                const alreadyInCart = cartToPreReserve.some((cartItem) =>
                    cartItem.instancesSerialNumbers.includes(instance.serialNumber),
                );

                if (!alreadyInCart) {
                    serialNumberToAdd = instance.serialNumber;
                    break;
                }
            }

            // If no available instances existed
            if (!serialNumberToAdd) {
                return;
            }

            // Add new instance to a correct item + add all of this to existed cart
            updatedItems = cartToPreReserve.map((cartItem) =>
                cartItem.itemName === itemData.name
                    ? {
                          ...cartItem,
                          instancesSerialNumbers: [...cartItem.instancesSerialNumbers, serialNumberToAdd],
                      }
                    : cartItem,
            );

            preReserveItem(
                {
                    startDate: startDate!,
                    endDate: endDate!,
                    items: updatedItems,
                },
                {
                    onSuccess: async (data) => {
                        createPreReserve(data!.expiresAt);
                        addToCart(toCartItem(itemData));
                        await queryClient.invalidateQueries({
                            queryKey: ["itemInfo"],
                        });
                        enqueueSnackbar("Item added to cart", {
                            variant: "success",
                            autoHideDuration: 1000,
                        });
                    },
                },
            );
        }
    };

    const handleSelectPlan = (flag: string) => {
        setSelectedPlan(flag);
        setIsOpenPricing(true);
    };

    const canRent = isAuthenticated && authType === "CLIENT";
    const instanceCount = itemData.instances!.length;
    const rentReady = datesSelected && instanceCount > 0;

    return (
        <Layout className="min-h-screen bg-background flex flex-col">
            <div className="container mx-auto px-4 py-6 md:py-8">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8">
                    {/* Left column - images */}
                    <ItemDetailImage itemName={itemData.name} itemFiles={itemData.files} />

                    {/* Right column - details */}
                    <div className="flex flex-col space-y-6 md:col-span-3">
                        <Card className="p-5 sm:p-6">
                            <div className="flex flex-col gap-6">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                        {itemData.name}
                                    </h1>
                                    <Badge tone={instanceCount > 0 ? "success" : "danger"} dot>
                                        {getAvailabilityLabel(instanceCount)}
                                    </Badge>
                                </div>

                                <div>
                                    <p className="text-sm text-foreground-500">
                                        {itemData.description || "No description available"}
                                    </p>
                                </div>

                                {itemData.pricings && itemData.pricings.length > 0 && (
                                    <div>
                                        <SectionLabel as="h3" className="mb-4">
                                            Choose a rental plan
                                        </SectionLabel>
                                        <PricingItems pricing={itemData.pricings[0]} onSelectPlan={handleSelectPlan} />
                                        {datesSelected && (
                                            <div className="mt-6">
                                                <RentalSummary
                                                    cartEntries={cartEntries}
                                                    clearCart={clearCart}
                                                    clearDates={clearDates}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="flex justify-center">
                                    <Button
                                        size="lg"
                                        className="w-full"
                                        isDisabled={!datesSelected || instanceCount === 0}
                                        onPress={canRent ? handleRentClick : () => setIsOpenLogin((prev) => !prev)}
                                        startContent={
                                            rentReady ? (
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-5 w-5"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                                                    />
                                                </svg>
                                            ) : null
                                        }
                                    >
                                        {getRentButtonLabel(datesSelected, instanceCount, canRent)}
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>

            {isOpenLogin && (
                <LoginModal
                    onClose={() => setIsOpenLogin((prev) => !prev)}
                    onSwitchToRegister={() => {
                        setIsOpenLogin((prev) => !prev);
                        setIsOpenRegistration((prev) => !prev);
                    }}
                    onLoginSuccess={handleRentClick}
                    shouldNavigate={false}
                />
            )}
            {isOpenRegistration && (
                <RegistrationModal
                    onClose={() => setIsOpenRegistration((prev) => !prev)}
                    onSwitchToLogin={() => {
                        setIsOpenLogin((prev) => !prev);
                        setIsOpenRegistration((prev) => !prev);
                    }}
                />
            )}

            {isOpenPricing && (
                <PricingModal selectedPlan={selectedPlan ?? ""} onClose={() => setIsOpenPricing(false)} />
            )}
        </Layout>
    );
};

export default ItemDetailPage;
