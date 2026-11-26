import { LuCircleX } from "react-icons/lu";
import AppModal from "@/components/ui/AppModal";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import type { ModalWindowBaseProps } from "./modalTypes";

function ModalWindowCancel({
    onClose,
    title = "Cancel",
    description = "Are you sure you want to cancel?",
    note = "Item will be cancelled permanently",
    cancelHandler,
    textMainButton = "Cancel",
}: Readonly<
    ModalWindowBaseProps & {
        cancelHandler: () => void;
        textMainButton?: string;
    }
>) {
    return (
        <AppModal
            isOpen
            onClose={onClose}
            title={title}
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        No, keep the order
                    </Button>
                    <Button variant="danger" onPress={cancelHandler}>
                        {textMainButton}
                    </Button>
                </>
            }
        >
            <div className="flex flex-col items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-50">
                    <LuCircleX className="h-6 w-6 text-danger-600" />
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

export default ModalWindowCancel;
