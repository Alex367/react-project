import type * as api from "@/api/shared/schema";
import ItemLineRow from "@/components/itemcard/ItemLineRow";
import Card from "@/components/ui/Card";

function ClientOrderList({ order }: Readonly<{ order: api.OrderResponseDto }>) {
    // A cancelled or failed order has released its items, so the list may be absent.
    const orderItems = order.orderItems ?? [];

    return (
        <Card className="p-6 sm:p-8">
            <div className="mb-6 flex items-baseline justify-between">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    <span>Booked items</span>
                    <span className="ml-2 tabular-nums text-foreground-400">({orderItems.length})</span>
                </h2>
            </div>

            <div className="space-y-3">
                {orderItems.map((item) => (
                    <ItemLineRow
                        key={item.name}
                        name={item.name}
                        quantity={item.instances?.length ?? 0}
                        image={item.files?.[0]}
                    />
                ))}
            </div>
        </Card>
    );
}

export default ClientOrderList;
