import PricingUtils from "@/util/PricingUtils";
import type * as api from "@/api/shared/schema";

function ItemCardPrice({ pricing }: Readonly<{ pricing?: api.ItemPricingResponseDto[] | null }>) {
    return (
        // Margins alone left the three parts as one unbreakable run that
        // overflowed the card in the two-column mobile grid; flex lets the line
        // wrap between them while the amount's NBSP keeps it whole.
        <p className="flex flex-wrap items-baseline gap-x-1 text-sm font-medium text-foreground sm:text-base">
            <span>from</span>
            <span className="font-semibold">
                {pricing && pricing.length > 0
                    ? PricingUtils.calculateLowestWeeklyPrice(pricing[0])
                    : "Price not available"}
            </span>
            <span className="text-xs font-normal text-foreground-400">/week</span>
        </p>
    );
}

export default ItemCardPrice;
