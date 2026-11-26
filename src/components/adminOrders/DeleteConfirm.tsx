import type { SelectionProps } from "./orderBoardTypes";
import { IoTrashOutline } from "react-icons/io5";
import { useDeleteOrders } from "@/hooks/useDeleteOrders";
import AppModal from "@/components/ui/AppModal";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";

function DeleteConfirm({
    onClose,
    selectedItems,
    setSelectedItems,
}: Readonly<
    SelectionProps & {
        onClose: () => void;
    }
>) {
    const { adminDeleteOrderAsync, isPending } = useDeleteOrders();

    async function deleteHandler() {
        const results = await adminDeleteOrderAsync({
            selectedItems,
        });
        const failedCount = results.filter((item) => item.status === "rejected").length;
        if (failedCount === 0) {
            setSelectedItems([]);
            onClose();
        }
    }

    const titleValue = selectedItems.length < 2 ? " order" : " orders";

    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="sm"
            title={`Delete ${titleValue}`}
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button variant="danger" onPress={deleteHandler} isLoading={isPending}>
                        Delete
                    </Button>
                </>
            }
        >
            <div className="flex flex-col items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-50">
                    <IoTrashOutline className="h-6 w-6 text-danger-600" />
                </div>
                <p className="text-center text-base font-semibold text-foreground">
                    Are you sure you want to delete
                    {selectedItems.length < 2 ? " 1 item?" : ` ${selectedItems.length} items?`}
                </p>
                <Alert tone="warning" className="w-full">
                    <span className="font-semibold">Note:</span> Only orders with status &quot;Cancelled&quot; or
                    &quot;Completed&quot; can be deleted.
                </Alert>
            </div>
        </AppModal>
    );
}

export default DeleteConfirm;
