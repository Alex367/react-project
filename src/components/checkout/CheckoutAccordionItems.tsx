import { Accordion, AccordionItem, Checkbox, CheckboxGroup, Radio, RadioGroup } from "@heroui/react";
import { routes } from "@/config/routes";
import CheckoutItemsHeader from "./CheckoutItemsHeader";
import ItemLineRow from "@/components/itemcard/ItemLineRow";
import CheckoutMap from "./CheckoutMap";
import type { CartEntry } from "@/context/CartContext";

interface CheckoutAccordionItemsProps {
    paymentMethod: string;
    setPaymentMethod: (value: string) => void;
    deliveryAddress: string;
    setDeliveryAddress: (value: string) => void;
    agreements: string[];
    setAgreements: (value: string[]) => void;
    areAgreementsSelected: boolean;
    cartEntries: CartEntry[];
}

function getOrderDetailsItemsLabel(count: number): string {
    if (count === 0) return "no items";
    return count > 1 ? `${count} items` : `${count} item`;
}

function CheckoutAccordionItems({
    paymentMethod,
    setPaymentMethod,
    deliveryAddress,
    setDeliveryAddress,
    agreements,
    setAgreements,
    areAgreementsSelected,
    cartEntries,
}: Readonly<CheckoutAccordionItemsProps>) {
    const orderDetailsItems = getOrderDetailsItemsLabel(cartEntries?.length ?? 0);

    return (
        <div className="order-2 space-y-6 lg:row-span-3 lg:space-y-3 lg:col-span-2 lg:order-1 mx-0">
            <Accordion
                variant="splitted"
                itemClasses={{
                    base: "mb-4 rounded-large border border-divider bg-content1 shadow-small",
                    title: "py-1 mb-4",
                }}
                selectionMode="multiple"
                defaultExpandedKeys={["1", "2", "3", "4", "5"]}
            >
                {/* Priority Delivery */}
                <AccordionItem
                    isDisabled
                    key="1"
                    aria-label="Priority Delivery"
                    subtitle="Unavailable now"
                    title={<CheckoutItemsHeader index={1} title="Priority Delivery" label="Unavailable" />}
                >
                    <p className="text-sm text-foreground-500">Currently unavailable.</p>
                </AccordionItem>

                {/* Delivery Address */}
                <AccordionItem
                    key="2"
                    aria-label="Delivery Address"
                    subtitle="Choose the exact location for handoff"
                    title={<CheckoutItemsHeader index={2} title="Delivery Address" valid={deliveryAddress} />}
                >
                    <CheckoutMap address={deliveryAddress} setAddress={setDeliveryAddress} />
                </AccordionItem>

                {/* Payment Method */}
                <AccordionItem
                    key="3"
                    aria-label="Payment Method"
                    subtitle="One available method for now"
                    title={<CheckoutItemsHeader index={3} title="Payment Method" valid={paymentMethod} />}
                >
                    <RadioGroup
                        value={paymentMethod}
                        onValueChange={setPaymentMethod}
                        aria-label="Payment Method"
                        color="primary"
                        classNames={{ wrapper: "gap-8 m-2 mb-4" }}
                    >
                        <Radio
                            value="CASH"
                            description="Pay with cash in person when your order is delivered"
                            classNames={{
                                base: "max-w-full rounded-medium border border-divider bg-content2 data-[selected=true]:border-foreground p-4",
                                label: "text-sm font-semibold text-foreground ml-4",
                                description: "text-sm text-foreground-500 ml-4",
                            }}
                        >
                            Cash on delivery
                        </Radio>
                        <Radio
                            value="CARD_DISABLED"
                            isDisabled
                            description="Pay securely online with your credit or debit card. Coming soon"
                            classNames={{
                                base: "max-w-full rounded-medium border border-divider bg-content2 data-[selected=true]:border-foreground p-4",
                                label: "text-sm font-semibold text-foreground ml-4",
                                description: "text-sm text-foreground-500 ml-4",
                            }}
                        >
                            Credit / Debit card
                        </Radio>
                    </RadioGroup>
                </AccordionItem>

                {/* Agreements */}
                <AccordionItem
                    key="4"
                    aria-label="Agreements"
                    subtitle="Terms and deposit rules accepted"
                    title={<CheckoutItemsHeader index={4} title="Agreements" valid={areAgreementsSelected} />}
                >
                    <CheckboxGroup
                        classNames={{ wrapper: "gap-4 mb-4" }}
                        color="primary"
                        value={agreements}
                        onValueChange={setAgreements}
                    >
                        <div className="flex max-w-full items-center justify-start rounded-medium border border-divider bg-content2 p-4">
                            <Checkbox
                                value="termsAgreement"
                                classNames={{
                                    label: "text-sm text-foreground ml-4",
                                }}
                            >
                                I agree to the
                            </Checkbox>

                            <div className="ml-1 text-sm text-foreground">
                                <a
                                    href={routes.support()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium text-info-700 underline underline-offset-2"
                                >
                                    Rental Conditions
                                </a>
                            </div>
                        </div>
                    </CheckboxGroup>
                </AccordionItem>

                {/* Order details */}
                <AccordionItem
                    key="5"
                    aria-label="Order details"
                    subtitle={`${orderDetailsItems} ready for checkout`}
                    title={<CheckoutItemsHeader index={5} title="Order details" valid={cartEntries?.length > 0} />}
                >
                    {cartEntries?.length === 0 ? (
                        <p className="text-sm text-foreground-500">Your cart is empty.</p>
                    ) : (
                        <div className="space-y-3 pb-2">
                            {cartEntries.map((entry: CartEntry) => (
                                <ItemLineRow
                                    key={entry.item.name}
                                    name={entry.item.name}
                                    quantity={entry.serialNumbers?.length ?? 0}
                                    image={entry.item.files?.[0]}
                                />
                            ))}
                        </div>
                    )}
                </AccordionItem>
            </Accordion>
        </div>
    );
}

export default CheckoutAccordionItems;
