import type * as api from "@/api/shared/schema";

function AdminOrderItemInstance({ instance }: Readonly<{ instance: api.ItemInstanceResponseDto }>) {
    return (
        <div className="border-t border-divider pt-3 mt-3 first:border-t-0 first:mt-0 first:pt-0">
            <div className="flex justify-between items-center mb-2">
                <div className="text-sm">
                    <span className="font-medium">Serial Number: </span>
                    {instance.serialNumber}
                </div>
            </div>
        </div>
    );
}

export default AdminOrderItemInstance;
