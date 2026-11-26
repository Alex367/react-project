import { PiApproximateEqualsBold, PiCalendarDotsDuotone, PiPlusBold } from "react-icons/pi";
import PricingUtils from "@/util/PricingUtils";
import { useConfirmedPlanContext } from "@/context/useConfirmedPlanContext";
import { cx } from "@/components/ui/cx";
import type * as api from "@/api/shared/schema";
import SectionLabel from "@/components/ui/SectionLabel";

const PRICING_PLANS: {
    flag: string;
    label: string;
    key: "pricePerWeek" | "pricePerMonth" | "pricePerTwoMonths" | "pricePerThreeMonths";
    utilKey: string;
    highlight?: boolean;
}[] = [
    { flag: "weekly", label: "Weekly", key: "pricePerWeek", utilKey: "week" },
    { flag: "monthly", label: "Monthly", key: "pricePerMonth", utilKey: "month" },
    { flag: "twoMonths", label: "2 Months", key: "pricePerTwoMonths", utilKey: "twoMonths" },
    { flag: "threeMonths", label: "3 Months", key: "pricePerThreeMonths", utilKey: "threeMonths", highlight: true },
];

const planCardBase = cx(
    "group text-left px-4 py-3 rounded-medium border bg-content1 transition-all",
    "hover:-translate-y-0.5 hover:shadow-medium",
);

function PricingItems({
    pricing,
    onSelectPlan,
}: Readonly<{
    pricing: api.ItemPricingResponseDto;
    onSelectPlan: (flag: string) => void;
}>) {
    const { confirmedPlanValue } = useConfirmedPlanContext();

    // Column count follows the actual container width so plan cards never get narrower than their content.
    return (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(185px,1fr))] gap-3 lg:gap-4">
            {PRICING_PLANS.map(({ flag, label, key, utilKey, highlight }) => (
                <button
                    key={flag}
                    type="button"
                    aria-pressed={confirmedPlanValue === flag}
                    onClick={() => onSelectPlan(flag)}
                    className={cx(
                        planCardBase,
                        confirmedPlanValue === flag
                            ? "border-foreground bg-content2 shadow-small"
                            : "border-default-200 hover:border-default-300",
                    )}
                >
                    <div className="relative flex h-5 items-center justify-between gap-2">
                        <SectionLabel as="span">{label}</SectionLabel>
                        {highlight && (
                            <span
                                className="absolute -right-1 top-0 rounded-full bg-primary px-2 py-0.5 text-center
                                text-xs font-semibold text-primary-foreground"
                            >
                                Best Value
                            </span>
                        )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline gap-1">
                        <span className="text-lg font-bold tabular-nums text-foreground">
                            {PricingUtils.formatMoney(Math.round(Number.parseFloat(pricing[key])), pricing.currency)}
                        </span>
                    </div>

                    <div className="mt-2">
                        <span
                            className={cx(
                                "inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                                highlight ? "bg-primary/10 text-foreground" : "bg-content2 text-foreground-500",
                            )}
                        >
                            <PiApproximateEqualsBold size={12} />
                            {PricingUtils.calculateWeeklyPrice(pricing[key], pricing.currency, utilKey)} / week
                        </span>
                    </div>
                </button>
            ))}

            <button
                type="button"
                aria-pressed={confirmedPlanValue === "custom"}
                onClick={() => onSelectPlan("custom")}
                className={cx(
                    planCardBase,
                    confirmedPlanValue === "custom"
                        ? "border-foreground bg-content2 shadow-small"
                        : "border-default-200 hover:border-default-300",
                )}
            >
                <div className="relative flex h-5 items-center justify-between gap-2">
                    <SectionLabel as="span">Custom</SectionLabel>
                    <PiCalendarDotsDuotone size={16} className="absolute -right-1 top-0 text-foreground" />
                </div>

                <div className="mt-1">
                    <span className="inline-block whitespace-nowrap rounded-full text-xs font-medium text-foreground-500">
                        Pick your dates
                    </span>
                </div>

                <div className="mt-2">
                    <span
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-content2 px-2 py-0.5
                        text-xs font-medium text-foreground-500"
                    >
                        <PiPlusBold size={12} />
                        Build your own plan
                    </span>
                </div>
            </button>
        </div>
    );
}

export default PricingItems;
