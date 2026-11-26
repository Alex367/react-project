import type { ReactNode } from "react";
import AppModal from "@/components/ui/AppModal";
import ItemFormStepper from "./ItemFormStepper";

/**
 * Shell shared by the create and update item modals: title, step header and the
 * scrolling area the steps render into. AppModal's body already supplies the
 * horizontal padding, so steps only deal with their own content.
 */
function ItemFormModal({
    title,
    step,
    steps,
    onClose,
    children,
}: Readonly<{
    title: ReactNode;
    step: number;
    steps?: { id: number; label: string }[];
    onClose: () => void;
    children: ReactNode;
}>) {
    return (
        <AppModal isOpen onClose={onClose} size="2xl" title={title}>
            <div className="border-b border-divider pb-5">
                <ItemFormStepper step={step} steps={steps} />
            </div>
            <div className="max-h-[70vh] overflow-y-auto py-5">{children}</div>
        </AppModal>
    );
}

export default ItemFormModal;
