import type * as api from "@/api/shared/schema";
import PricingUtils from "@/util/PricingUtils";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { cx } from "@/components/ui/cx";
import SectionLabel from "@/components/ui/SectionLabel";

const PRICING_PLANS: {
    label: string;
    key: "pricePerWeek" | "pricePerMonth" | "pricePerTwoMonths" | "pricePerThreeMonths";
    utilKey: string;
    highlight?: boolean;
}[] = [
    { label: "Weekly", key: "pricePerWeek", utilKey: "week" },
    { label: "Monthly", key: "pricePerMonth", utilKey: "month" },
    { label: "Two Months", key: "pricePerTwoMonths", utilKey: "twoMonths" },
    { label: "Three Months", key: "pricePerThreeMonths", utilKey: "threeMonths", highlight: true },
];

function AdminItemDetailDescription({
    itemName,
    itemDescription,
    itemPricing,
}: Readonly<{
    itemName: string;
    itemDescription: string;
    itemPricing?: api.ItemPricingResponseDto[] | null;
}>) {
    const pricing = itemPricing?.[0];

    return (
        <div className="flex flex-col md:col-span-3">
            <Card className="p-5 sm:p-6">
                <div className="flex flex-col gap-6">
                    {/* The page already owns the h1, so the item name is a section title here. */}
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">{itemName}</h2>

                    <div>
                        <SectionLabel as="h3" className="mb-2">
                            Description
                        </SectionLabel>
                        <p className="text-sm text-foreground-600">{itemDescription || "No description available"}</p>
                    </div>

                    {pricing && (
                        <div>
                            <SectionLabel as="h3" className="mb-3">
                                Pricing Options
                            </SectionLabel>
                            {/* Column count follows the real container width so price strings never overflow a tile. */}
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(185px,1fr))] gap-3">
                                {PRICING_PLANS.map(({ label, key, utilKey, highlight }) => (
                                    <div
                                        key={key}
                                        className={cx(
                                            "rounded-medium border p-3 transition-colors",
                                            highlight
                                                ? "border-foreground bg-content2"
                                                : "border-divider hover:border-default-300",
                                        )}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                            <SectionLabel as="span">{label}</SectionLabel>
                                            {highlight && (
                                                <Badge className="border-transparent bg-primary text-primary-foreground">
                                                    Best Value
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="mt-1 text-base font-bold tabular-nums">
                                            {PricingUtils.formatMoney(
                                                Math.round(Number.parseFloat(pricing[key])),
                                                pricing.currency,
                                            )}
                                        </div>
                                        <div
                                            className={cx(
                                                "mt-1 text-xs",
                                                highlight ? "text-foreground-600" : "text-foreground-500",
                                            )}
                                        >
                                            <span>Weekly price: </span>
                                            <span className={cx(highlight && "font-medium")}>
                                                {PricingUtils.calculateWeeklyPrice(
                                                    pricing[key],
                                                    pricing.currency,
                                                    utilKey,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}

export default AdminItemDetailDescription;
