import { AiOutlineDelete } from "react-icons/ai";
import AppModal from "@/components/ui/AppModal";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import type { ModalWindowBaseProps } from "./modalTypes";

function ModalWindowDelete({
    onClose,
    title = "Delete",
    description = "Are you sure you want to delete?",
    note = "Item will be deleted permanently",
    deleteHandler,
}: Readonly<ModalWindowBaseProps & { deleteHandler: () => void }>) {
    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="sm"
            title={title}
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="danger" onPress={deleteHandler}>
                        Delete
                    </Button>
                </>
            }
        >
            <div className="flex flex-col items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-50">
                    <AiOutlineDelete className="h-6 w-6 text-danger-600" />
                </div>
                <p className="text-center text-base font-semibold text-foreground">{description}</p>
                <Alert tone="warning" className="w-full">
                    <span className="font-semibold">Note: </span>
                    {note}
                </Alert>
            </div>
        </AppModal>
    );
}

export default ModalWindowDelete;
