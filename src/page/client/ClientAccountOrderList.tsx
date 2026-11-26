import type * as api from "@/api/shared/schema";
import { useMemo } from "react";
import { ORDER_STATUS } from "@/util/GlobalVariables";
import ClientAccountOrderItem from "./ClientAccountOrderItem";

const STATUS_PRIORITY = {
    [ORDER_STATUS.PLACED]: 1,
    [ORDER_STATUS.ACTIVE]: 2,
    [ORDER_STATUS.COMPLETED]: 3,
    [ORDER_STATUS.CANCELLED]: 4,
};

const getStatusPriority = (status: string) => {
    const upperStatus = status?.toUpperCase() || "";
    return (STATUS_PRIORITY as Record<string, number>)[upperStatus] ?? 5;
};

function ClientAccountOrderList({ orders }: Readonly<{ orders?: api.OrderResponseDto[] }>) {
    const sortedOrders = useMemo(() => {
        return [...(orders || [])].sort((a, b) => {
            const statusDiff = getStatusPriority(a.status) - getStatusPriority(b.status);

            if (statusDiff !== 0) {
                return statusDiff;
            }

            const aStart = a.startDate ? Date.parse(a.startDate) : Number.MAX_SAFE_INTEGER;
            const bStart = b.startDate ? Date.parse(b.startDate) : Number.MAX_SAFE_INTEGER;

            return aStart - bStart;
        });
    }, [orders]);

    return (
        <section className="w-full">
            <header className="mb-4 flex items-baseline justify-between">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Orders<span className="ml-2 tabular-nums text-foreground-400">({(orders ?? []).length})</span>
                </h2>
            </header>

            {(orders ?? []).length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-large border border-dashed border-divider py-16">
                    <p className="font-medium text-foreground-500">No orders found in your history.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {sortedOrders.map((order) => (
                        <ClientAccountOrderItem key={order.orderNumber} order={order} />
                    ))}
                </div>
            )}
        </section>
    );
}

export default ClientAccountOrderList;
