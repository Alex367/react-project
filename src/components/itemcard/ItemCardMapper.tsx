import ItemCard from "../itemcard/ItemCard";
import type * as api from "@/api/shared/schema";

function ItemCardMapper({ items }: Readonly<{ items: api.ItemResponseDto[] }>) {
    return (
        <>
            {items.map((item) => (
                <ItemCard key={item.name} item={item} />
            ))}
        </>
    );
}

export default ItemCardMapper;
