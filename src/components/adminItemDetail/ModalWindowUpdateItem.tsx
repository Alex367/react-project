import type * as api from "@/api/shared/schema";
import { useState } from "react";
import ItemFormModal from "./ItemFormModal";
import UpdateItemStepOne from "./UpdateItemStepOne";
import UpdateItemStepTwo from "./UpdateItemStepTwo";

function ModalWindowUpdateItem({
    onClose,
    itemData,
}: Readonly<{
    onClose: () => void;
    itemData: api.ItemResponseDto;
}>) {
    const [step, setStep] = useState(1);

    return (
        <ItemFormModal title={itemData.name} step={step} onClose={onClose}>
            {step === 1 ? (
                <UpdateItemStepOne itemData={itemData} setStep={setStep} />
            ) : (
                <UpdateItemStepTwo itemData={itemData} onClose={onClose} setStep={setStep} />
            )}
        </ItemFormModal>
    );
}

export default ModalWindowUpdateItem;
