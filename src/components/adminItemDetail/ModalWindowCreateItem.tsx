import type { ItemDetailsFormValues } from "./itemDetailTypes";
import { useState } from "react";
import ItemFormModal from "./ItemFormModal";
import CreateItemStepOne from "./CreateItemStepOne";
import CreateItemStepTwo from "./CreateItemStepTwo";
import CreateItemStepThree from "./CreateItemStepThree";

const CREATE_STEPS = [
    { id: 1, label: "Item details" },
    { id: 2, label: "Upload images" },
    { id: 3, label: "Item instances" },
];

function ModalWindowCreateItem({ onClose }: Readonly<{ onClose: () => void }>) {
    const [step, setStep] = useState(1);
    // Kept in the shell so going back restores what was typed on every step.
    const [details, setDetails] = useState<ItemDetailsFormValues | null>(null);
    const [images, setImages] = useState<File[]>([]);
    const [instances, setInstances] = useState<string[]>([]);

    const handleDetailsSubmit = (values: ItemDetailsFormValues) => {
        setDetails(values);
        setStep(2);
    };

    return (
        <ItemFormModal title="Create New Item" step={step} steps={CREATE_STEPS} onClose={onClose}>
            {(step === 1 || !details) && (
                <CreateItemStepOne defaultValues={details} onSubmitDetails={handleDetailsSubmit} onCancel={onClose} />
            )}
            {step === 2 && details && (
                <CreateItemStepTwo
                    defaultImages={images}
                    onBack={() => setStep(1)}
                    onNext={(files) => {
                        setImages(files);
                        setStep(3);
                    }}
                />
            )}
            {step === 3 && details && (
                <CreateItemStepThree
                    details={details}
                    images={images}
                    defaultInstances={instances}
                    onInstancesChange={setInstances}
                    onBack={() => setStep(2)}
                    onClose={onClose}
                />
            )}
        </ItemFormModal>
    );
}

export default ModalWindowCreateItem;
