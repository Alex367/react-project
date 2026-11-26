import { cx } from "./cx";
import PricingUtils from "@/util/PricingUtils";

/**
 * One statement line: label on the left, amount on the right, so related
 * figures stack into a column the eye can sum. `emphasized` marks a headline
 * figure; `warnWhenPositive` additionally turns it to the warning ink while it
 * is non-zero — for the figures that demand an action, not for good news.
 */
export default function MoneyRow({
    label,
    amount,
    currency,
    emphasized = false,
    warnWhenPositive = false,
}: Readonly<{ label: string; amount: string; currency: string; emphasized?: boolean; warnWhenPositive?: boolean }>) {
    const highlighted = warnWhenPositive && Number(amount) > 0;

    return (
        <div className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-foreground-500">{label}</dt>
            <dd
                className={cx(
                    "text-sm font-semibold tabular-nums text-foreground",
                    emphasized && "text-base font-bold",
                    highlighted && "text-warning-600",
                )}
            >
                {PricingUtils.formatMoney(Number(amount), currency)}
            </dd>
        </div>
    );
}
