import type { LaneFocus, OrderStatusKey, SelectedOrder } from "./orderBoardTypes";
import { useEffect, useState } from "react";
import OrderLane from "./OrderLane";
import ModalSelection from "./ModalSelection";

const ORDER_STATUS = {
    PLACED: "PLACED",
    DELIVERING: "DELIVERING",
    ACTIVE: "ACTIVE",
    RETURNING: "RETURNING",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED",
};

const statusColorMap = {
    PLACED: "bg-info-500",
    DELIVERING: "bg-warning-500",
    ACTIVE: "bg-success-600",
    RETURNING: "bg-foreground-600",
    COMPLETED: "bg-foreground-400",
    CANCELLED: "bg-danger-500",
};

function AdminOrdersMainContent() {
    const [selectedItems, setSelectedItems] = useState<SelectedOrder[]>([]);
    const [focus, setFocus] = useState<LaneFocus | null>(null);

    const orderCategories = Object.entries(ORDER_STATUS).map(([key, value]) => ({
        key,
        value,
        colorClass: (statusColorMap as Record<string, string>)[value],
    }));

    function toggleFocus(status: OrderStatusKey) {
        setFocus((current) => (current?.status === status ? null : { status, filter: "ALL" }));
    }

    // Esc leaves the focused lane — unless an open menu or dialog has already taken the key for itself.
    useEffect(() => {
        if (!focus) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            if (event.target instanceof Element && event.target.closest('[role="dialog"], [role="menu"]')) return;
            setFocus(null);
        }

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [focus]);

    return (
        <>
            <div className="relative">
                <div className="-mx-1 px-1 pb-4">
                    <div className="flex h-[calc(100vh-220px)] gap-4 lg:gap-6">
                        {/* Every lane stays mounted while one is focused: unmounting would drop its sort
                            and refetch every page it had loaded. */}
                        {orderCategories.map((category) => {
                            const status = category.value as OrderStatusKey;

                            return (
                                <OrderLane
                                    key={category.key}
                                    category={status}
                                    colorClass={category.colorClass}
                                    selectedItems={selectedItems}
                                    setSelectedItems={setSelectedItems}
                                    isFocused={focus?.status === status}
                                    isHidden={focus !== null && focus.status !== status}
                                    filter={focus?.status === status ? focus.filter : "ALL"}
                                    onFilterChange={(filter) => setFocus({ status, filter })}
                                    onToggleFocus={() => toggleFocus(status)}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>

            {selectedItems.length > 0 && (
                <ModalSelection selectedItems={selectedItems} setSelectedItems={setSelectedItems} />
            )}
        </>
    );
}

export default AdminOrdersMainContent;
