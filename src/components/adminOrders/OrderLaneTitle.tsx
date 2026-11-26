import type { Ref } from "react";
import type * as api from "@/api/shared/schema";
import { LuMaximize2, LuMinimize2 } from "react-icons/lu";
import SortByDate from "./SortByDate";
import Button from "@/components/ui/Button";
import HintTooltip from "@/components/ui/HintTooltip";
import SectionLabel from "@/components/ui/SectionLabel";

function OrderLaneTitle({
    colorClass,
    category,
    sortOrder,
    setSortOrder,
    orderNumbers,
    hasMore,
    isFocused,
    onToggleFocus,
    toggleRef,
}: Readonly<{
    colorClass: string;
    category: string;
    sortOrder: api.SortDirectionEnum;
    setSortOrder: (v: api.SortDirectionEnum) => void;
    orderNumbers?: number;
    /** More pages may follow, so the count is of what is loaded, not of the whole lane. */
    hasMore: boolean;
    isFocused: boolean;
    onToggleFocus: () => void;
    toggleRef?: Ref<HTMLButtonElement>;
}>) {
    return (
        <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
                <SectionLabel as="h3">{category}</SectionLabel>
            </div>
            <div className="flex items-center gap-2">
                <SortByDate sortOrder={sortOrder} setSortOrder={setSortOrder} />
                <span className="rounded-full bg-content3 px-2 py-0.5 text-xs font-bold tabular-nums text-foreground-600">
                    {orderNumbers}
                    {hasMore ? "+" : ""}
                </span>
                <HintTooltip hint={isFocused ? "Back to all lanes." : "Show this lane on its own, wide."}>
                    <Button
                        ref={toggleRef}
                        isIconOnly
                        variant="ghost"
                        aria-label={`Focus ${category} lane`}
                        aria-pressed={isFocused}
                        onPress={onToggleFocus}
                    >
                        {isFocused ? (
                            <LuMinimize2 aria-hidden className="h-4 w-4" />
                        ) : (
                            <LuMaximize2 aria-hidden className="h-4 w-4" />
                        )}
                    </Button>
                </HintTooltip>
            </div>
        </div>
    );
}

export default OrderLaneTitle;
