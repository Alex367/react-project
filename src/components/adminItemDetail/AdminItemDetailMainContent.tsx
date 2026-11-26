import type * as api from "@/api/shared/schema";
import ItemDetailImage from "../itemDetail/ItemDetailImage";
import AdminItemDetailDescription from "./AdminItemDetailDescription";

function AdminItemDetailMainContent({ itemData }: Readonly<{ itemData: api.ItemResponseDto }>) {
    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-5 lg:gap-8">
            <ItemDetailImage itemName={itemData.name} itemFiles={itemData.files} />
            <AdminItemDetailDescription
                itemName={itemData.name}
                itemDescription={itemData.description}
                itemPricing={itemData.pricings}
            />
        </div>
    );
}

export default AdminItemDetailMainContent;
