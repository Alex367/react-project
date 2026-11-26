import { routes } from "@/config/routes";
import Button from "@/components/ui/Button";
import { useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import ModalWindowDelete from "../modalWindow/ModalWindowDelete";
import { useDeleteItem } from "@/hooks/useDeleteItem";
import { enqueueSnackbar } from "notistack";
import { useNavigate } from "react-router-dom";

function DeleteItem({ itemName }: Readonly<{ itemName: string }>) {
    const [isOpenDeleteItem, setIsOpenDeleteItem] = useState(false);
    const { deleteItem } = useDeleteItem();
    const navigate = useNavigate();

    function deleteHandler() {
        deleteItem(
            { name: itemName },
            {
                onSuccess: async () => {
                    setIsOpenDeleteItem(false);
                    enqueueSnackbar("Deleted successfully", { variant: "success", autoHideDuration: 1000 });
                    navigate(routes.employeeAdminItems());
                },
            },
        );
    }

    return (
        <>
            <Button
                variant="danger-soft"
                onPress={() => setIsOpenDeleteItem(true)}
                startContent={<AiOutlineDelete size={18} />}
            >
                Delete
            </Button>
            {isOpenDeleteItem && (
                <ModalWindowDelete
                    onClose={() => setIsOpenDeleteItem((prev) => !prev)}
                    title={`Delete ${itemName}`}
                    description={`Are you sure you want to delete ${itemName} ?`}
                    note={`Item "${itemName}" will be
                        deleted permanently.`}
                    deleteHandler={deleteHandler}
                />
            )}
        </>
    );
}

export default DeleteItem;
