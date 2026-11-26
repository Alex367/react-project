import type { ReactNode } from "react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import ModalWindowCreateItem from "@/components/adminItemDetail/ModalWindowCreateItem";

/** Opens the create-item modal in place, mirroring the update-item flow. */
function AddItemButton({ children }: Readonly<{ children: ReactNode }>) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button onPress={() => setIsOpen(true)}>{children}</Button>
            {isOpen && <ModalWindowCreateItem onClose={() => setIsOpen(false)} />}
        </>
    );
}

export default AddItemButton;
