import CheckoutHeader from "@/components/checkout/CheckoutHeader";
import CheckoutAccordionItems from "@/components/checkout/CheckoutAccordionItems";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import Layout from "@/components/layout/Layout";
import { useState } from "react";
import { useCartContext } from "@/context/useCartContext";
import { BsCart3 } from "react-icons/bs";
import ErrorFallback from "@/components/itemDetail/ErrorFallback";
import { useDeliveryCost } from "@/hooks/useDeliveryCost";
import { Spinner } from "@heroui/react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

function ClientCheckoutPage() {
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [agreements, setAgreements] = useState<string[]>([]);
    const { cartEntries, selectedLocation, clearCart } = useCartContext();

    const { deliveryCostData, isPending, isError, refetch } = useDeliveryCost(cartEntries);

    const areAgreementsSelected = agreements.includes("termsAgreement");

    const isCheckoutReady =
        deliveryAddress.trim() !== "" &&
        paymentMethod.trim() !== "" &&
        areAgreementsSelected &&
        cartEntries?.length > 0 &&
        !isError &&
        deliveryCostData !== undefined;

    return (
        <Layout displayFooter={false}>
            <div className="container mx-auto px-4 py-6 md:py-8">
                {cartEntries.length === 0 ? (
                    <ErrorFallback title={"Nothing to check out"} description={"Add some items to your cart first."}>
                        <BsCart3 className="h-10 w-10 text-foreground-400" />
                    </ErrorFallback>
                ) : (
                    <>
                        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Checkout</h1>
                        <div className="grid grid-cols-1 gap-6 lg:grid-flow-col lg:grid-cols-3 lg:gap-8">
                            <CheckoutAccordionItems
                                paymentMethod={paymentMethod}
                                setPaymentMethod={setPaymentMethod}
                                deliveryAddress={deliveryAddress}
                                setDeliveryAddress={setDeliveryAddress}
                                agreements={agreements}
                                setAgreements={setAgreements}
                                areAgreementsSelected={areAgreementsSelected}
                                cartEntries={cartEntries}
                            />
                            <CheckoutHeader />

                            {isPending && (
                                <div className="order-3 text-center lg:order-3 lg:row-span-1">
                                    <Spinner color="primary" size="md" label="Loading Summary..." />
                                </div>
                            )}

                            {isError && (
                                <div className="order-3 lg:order-3 lg:row-span-1">
                                    <Card className="flex flex-col items-center gap-3 p-6 text-center">
                                        <span className="text-sm text-foreground">
                                            Couldn't calculate delivery cost. Please try again.
                                        </span>
                                        <Button size="sm" onPress={() => refetch()}>
                                            Retry
                                        </Button>
                                    </Card>
                                </div>
                            )}

                            {!isPending && !isError && deliveryCostData && (
                                <CheckoutSummary
                                    isCheckoutReady={isCheckoutReady}
                                    cartEntries={cartEntries}
                                    selectedLocation={selectedLocation}
                                    clearCart={clearCart}
                                    deliveryCostData={deliveryCostData}
                                />
                            )}
                        </div>
                    </>
                )}
            </div>
        </Layout>
    );
}

export default ClientCheckoutPage;
