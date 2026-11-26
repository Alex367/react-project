import type * as api from "@/api/shared/schema";
import Button from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { ProcessingFilter } from "./orderBoardTypes";
import { matchesProcessingFilter } from "./laneFilter";

const FILTERS: { value: ProcessingFilter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "ON_HOLD", label: "On hold" },
    { value: "FAILED", label: "Failed" },
];

/**
 * The controls a focused lane adds: narrow it to held or failed orders, the ones
 * that need someone. The lane pages from the server, so the filter only sees what
 * is loaded, and says so while more is left to load.
 */
function OrderLaneFocusBar({
    orders,
    filter,
    onFilterChange,
    hasMore,
    hiddenSelectedCount,
}: Readonly<{
    orders: api.OrderResponseDto[];
    filter: ProcessingFilter;
    onFilterChange: (filter: ProcessingFilter) => void;
    hasMore: boolean;
    /** Selected orders that are not on screen: filtered out here, or sitting in the hidden lanes. */
    hiddenSelectedCount: number;
}>) {
    return (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
            <fieldset
                aria-label="Filter by processing state"
                className="flex min-w-0 gap-1 rounded-medium bg-content2 p-1"
            >
                {FILTERS.map(({ value, label }) => {
                    const isSelected = filter === value;
                    const count = orders.filter((order) => matchesProcessingFilter(order, value)).length;

                    return (
                        <Button
                            key={value}
                            size="sm"
                            variant={isSelected ? "secondary" : "ghost"}
                            aria-pressed={isSelected}
                            onPress={() => onFilterChange(value)}
                            className={cx(!isSelected && "border-1 border-transparent")}
                        >
                            {label} <span className="tabular-nums text-foreground-500">{count}</span>
                        </Button>
                    );
                })}
            </fieldset>

            {hasMore && <p className="text-xs text-foreground-500">Counts cover the loaded orders only.</p>}

            {hiddenSelectedCount > 0 && (
                <p className="text-xs font-medium text-foreground-600">
                    {hiddenSelectedCount} selected {hiddenSelectedCount === 1 ? "order is" : "orders are"} not shown
                    here.
                </p>
            )}
        </div>
    );
}

export default OrderLaneFocusBar;
