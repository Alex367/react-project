import type * as api from "@/api/shared/schema";
import type { OrderStatusKey, ProcessingFilter, SelectionProps } from "./orderBoardTypes";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useOrdersByStatus } from "@/hooks/useOrdersByStatus";
import OrderCard from "./OrderCard";
import { Spinner } from "@heroui/react";
import Button from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import OrderLaneTitle from "./OrderLaneTitle";
import OrderLaneFocusBar from "./OrderLaneFocusBar";
import { matchesProcessingFilter } from "./laneFilter";
import { defaultLaneSort } from "./laneSort";

const FILTER_EMPTY_TEXT: Record<Exclude<ProcessingFilter, "ALL">, string> = {
    ON_HOLD: "No orders on hold",
    FAILED: "No failed orders",
};

function OrderLane({
    category,
    colorClass,
    selectedItems,
    setSelectedItems,
    isFocused,
    isHidden,
    filter,
    onFilterChange,
    onToggleFocus,
}: Readonly<
    SelectionProps & {
        category: OrderStatusKey;
        colorClass: string;
        isFocused: boolean;
        isHidden: boolean;
        filter: ProcessingFilter;
        onFilterChange: (filter: ProcessingFilter) => void;
        onToggleFocus: () => void;
    }
>) {
    const [sortOrder, setSortOrder] = useState<api.SortDirectionEnum>(() => defaultLaneSort(category));
    const laneRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const wasFocused = useRef(isFocused);

    const { isPending, orders, fetchNextPage, isFetching, hasNextPage, isFetchingNextPage } = useOrdersByStatus({
        status: category,
        size: 10,
        dateSort: sortOrder,
    });

    // Back on the full board, bring this lane into view: the board scrolls sideways
    // without a visible scrollbar, and the lane may sit far to the right. Leaving from
    // the filter row unmounts the focused control, so keyboard focus returns to the
    // lane's toggle instead of falling to the top of the page.
    useEffect(() => {
        if (wasFocused.current && !isFocused) {
            laneRef.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
            const active = document.activeElement;
            if (!active || active === document.body) toggleRef.current?.focus();
        }
        wasFocused.current = isFocused;
    }, [isFocused]);

    // A page without an orders list flattens to undefined; keep only real orders.
    const loadedOrders = orders.filter((order): order is api.OrderResponseDto => order !== undefined);
    const orderNumbers = loadedOrders.length;
    const visibleOrders = loadedOrders.filter((order) => matchesProcessingFilter(order, filter));
    const visibleNumbers = new Set(visibleOrders.map((order) => order.orderNumber));
    const hiddenSelectedCount = selectedItems.filter((item) => !visibleNumbers.has(item.orderId)).length;

    function viewMoreHandler() {
        if (!hasNextPage || isFetching) return;
        fetchNextPage();
    }

    let laneContent: ReactNode;
    if (isPending) {
        laneContent = (
            <div className="col-span-full flex items-center justify-center py-12">
                <Spinner size="md" />
            </div>
        );
    } else if (visibleOrders.length === 0) {
        laneContent = (
            <div className="col-span-full flex flex-col items-center justify-center rounded-medium border-2 border-dashed border-divider py-12">
                <span className="text-xs font-medium text-foreground-500">
                    {filter === "ALL" ? "No orders found" : FILTER_EMPTY_TEXT[filter]}
                </span>
            </div>
        );
    } else {
        laneContent = visibleOrders.map((order) => (
            <OrderCard
                key={order.orderNumber}
                order={order}
                selectedItems={selectedItems}
                setSelectedItems={setSelectedItems}
            />
        ));
    }

    return (
        <div
            ref={laneRef}
            className={cx(
                "flex h-full flex-col",
                isFocused ? "min-w-0 flex-1" : "w-[300px] shrink-0 sm:w-[320px]",
                isHidden && "hidden",
            )}
        >
            <OrderLaneTitle
                colorClass={colorClass}
                category={category}
                sortOrder={sortOrder}
                setSortOrder={setSortOrder}
                orderNumbers={orderNumbers}
                hasMore={hasNextPage}
                isFocused={isFocused}
                onToggleFocus={onToggleFocus}
                toggleRef={toggleRef}
            />

            {isFocused && (
                <OrderLaneFocusBar
                    orders={loadedOrders}
                    filter={filter}
                    onFilterChange={onFilterChange}
                    hasMore={hasNextPage}
                    hiddenSelectedCount={hiddenSelectedCount}
                />
            )}

            <div
                className={cx(
                    "flex-1 gap-3 overflow-y-auto rounded-large border border-divider bg-content2 p-3",
                    isFocused
                        ? "grid auto-rows-min grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
                        : "flex flex-col",
                )}
            >
                {laneContent}

                {!isPending && hasNextPage && (
                    <div className="col-span-full">
                        <Button variant="ghost" size="sm" onPress={viewMoreHandler} className="w-full text-xs">
                            {isFetchingNextPage ? "Loading..." : "View more"}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default OrderLane;
