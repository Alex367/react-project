import AppModal from "../ui/AppModal";
import AppButton from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

function AdminOrderDeleteModal({
    isOpen,
    onClose,
    orderNumber,
    onConfirmDelete,
    isLoading,
}: Readonly<{
    isOpen: boolean;
    onClose: () => void;
    orderNumber: string;
    onConfirmDelete: () => void | Promise<void>;
    isLoading: boolean;
}>) {
    return (
        <AppModal
            isOpen={isOpen}
            onClose={onClose}
            size="sm"
            title="Confirm Order Deletion"
            footer={
                <>
                    <AppButton variant="ghost" onPress={onClose}>
                        Cancel
                    </AppButton>
                    <AppButton variant="danger" onPress={onConfirmDelete} isLoading={isLoading}>
                        Delete
                    </AppButton>
                </>
            }
        >
            <p className="text-foreground">
                Are you sure you want to delete the order <span className="font-semibold">{orderNumber}</span>? This
                action cannot be undone.
            </p>
            <Alert tone="danger" className="mt-3">
                <span className="font-semibold">Important:</span> Deleting an order will permanently remove all related
                information from the system.
            </Alert>
        </AppModal>
    );
}

export default AdminOrderDeleteModal;
