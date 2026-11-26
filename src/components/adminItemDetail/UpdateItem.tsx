import type * as api from "@/api/shared/schema";
import Button from "@/components/ui/Button";
import { useState } from "react";
import { AiOutlineEdit } from "react-icons/ai";
import ModalWindowUpdateItem from "./ModalWindowUpdateItem";

function UpdateItem({ itemData }: Readonly<{ itemData: api.ItemResponseDto }>) {
    const [isOpenUpdateItem, setIsOpenUpdateItem] = useState(false);

    return (
        <>
            <Button
                variant="secondary"
                onPress={() => setIsOpenUpdateItem(true)}
                startContent={<AiOutlineEdit size={18} />}
            >
                Update
            </Button>
            {isOpenUpdateItem && (
                <ModalWindowUpdateItem onClose={() => setIsOpenUpdateItem((prev) => !prev)} itemData={itemData} />
            )}
        </>
    );
}

export default UpdateItem;
