import type * as api from "@/api/shared/schema";
import CommonUtils from "@/util/CommonUtils";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { BsCart3 } from "react-icons/bs";

function AdminOrderItemRow({ item }: Readonly<{ item: api.ItemResponseDto }>) {
    const instances = item.instances ?? [];
    const quantity = instances.length;

    return (
        <div className="flex items-center gap-4 rounded-medium border border-divider bg-content2 p-3 sm:p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-small bg-content1 sm:h-20 sm:w-20">
                <img
                    src={CommonUtils.imageSrc(item.files?.[0])}
                    onError={CommonUtils.onImageError}
                    alt={item.name}
                    className="h-full w-full object-contain p-1"
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <p className="truncate text-base font-semibold text-foreground">{item.name}</p>

                    <Badge icon={<BsCart3 size="14" />} className="shrink-0 self-start sm:self-auto">
                        {quantity} {quantity === 1 ? "item" : "items"}
                    </Badge>
                </div>

                {quantity > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-foreground-500">Serial numbers:</span>
                        {instances.map((instance) => (
                            <span
                                key={instance.serialNumber}
                                className="rounded-full bg-content1 px-2 py-0.5 font-mono text-xs text-foreground-600"
                            >
                                {instance.serialNumber}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function AdminOrderList({ order }: Readonly<{ order: api.OrderResponseDto }>) {
    return (
        <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Items ({order.orderItems?.length || 0})
            </h2>
            {order.orderItems && order.orderItems.length > 0 ? (
                <div className="mt-4 space-y-3">
                    {order.orderItems.map((item, index) => (
                        <AdminOrderItemRow key={`${item.name}-${index}`} item={item} />
                    ))}
                </div>
            ) : (
                <p className="py-6 text-center text-foreground-500">No items in this order</p>
            )}
        </Card>
    );
}

export default AdminOrderList;
