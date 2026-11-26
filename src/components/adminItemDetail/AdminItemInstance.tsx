import type * as api from "@/api/shared/schema";
import type { InstanceKpi } from "./itemDetailTypes";
import { Switch } from "@heroui/react";
import Button from "@/components/ui/Button";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEdit } from "react-icons/ai";
import InstanceDetails from "./InstanceDetails";
import { useItemInstanceToggle } from "@/hooks/useItemInstanceToggle";
import AdminInstanceEdit from "./AdminInstanceEdit";
import { useItemInstanceDelete } from "@/hooks/useItemInstanceDelete";
import ModalWindowDelete from "../modalWindow/ModalWindowDelete";
import { useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import InstanceKPIBadge from "./InstanceKPIBadge";

function AdminItemInstance({
    instanceSerialNumber,
    isActive,
    kpi,
    unavailablePeriods,
}: Readonly<{
    instanceSerialNumber: string;
    isActive: boolean;
    kpi?: InstanceKpi;
    unavailablePeriods?: api.ItemUnavailablePeriodResponseDto[] | null;
}>) {
    const { toggleInstance } = useItemInstanceToggle();
    const { itemInstanceDelete } = useItemInstanceDelete();

    const itemDetailsData = useQueryClient();

    const [toDelete, setToDelete] = useState(false);
    const [toEdit, setToEdit] = useState(false);
    const [isOpenItemDetails, setIsOpenItemDetails] = useState(false);

    function deleteHandler() {
        itemInstanceDelete(
            { serialNumber: instanceSerialNumber },
            {
                onSuccess: async () => {
                    await itemDetailsData.invalidateQueries({
                        queryKey: ["itemInfo"],
                    });
                    await itemDetailsData.invalidateQueries({
                        queryKey: ["analyticsData"],
                    });
                    await itemDetailsData.invalidateQueries({
                        queryKey: ["intanceKPI"],
                    });
                    setToDelete(false);
                    enqueueSnackbar("Deleted successfully", { variant: "success", autoHideDuration: 1000 });
                },
            },
        );
    }

    return (
        <>
            <div className="flex items-center justify-between gap-3 rounded-medium border border-divider bg-content1 px-3 py-2 transition-colors hover:border-default-300">
                <button
                    type="button"
                    onClick={() => setIsOpenItemDetails(true)}
                    className="flex min-w-0 flex-1 flex-col items-start rounded-small px-1 py-1 text-left"
                >
                    <span className="block w-full truncate text-sm font-semibold text-foreground">
                        {instanceSerialNumber}
                    </span>
                    <span className="text-xs text-foreground-500">{isActive ? "Available" : "Disabled"}</span>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                    <InstanceKPIBadge kpi={kpi} />

                    <Switch
                        size="sm"
                        isSelected={isActive}
                        onValueChange={() => toggleInstance({ serialNumber: instanceSerialNumber })}
                        color="success"
                        aria-label={`Toggle status for ${instanceSerialNumber}`}
                    />

                    <Button
                        variant="ghost"
                        isIconOnly
                        aria-label={`Edit ${instanceSerialNumber}`}
                        onPress={() => setToEdit(true)}
                    >
                        <AiOutlineEdit size={18} />
                    </Button>
                    <Button
                        variant="danger-ghost"
                        isIconOnly
                        aria-label={`Delete ${instanceSerialNumber}`}
                        isDisabled={isActive}
                        onPress={() => setToDelete(true)}
                    >
                        <AiOutlineDelete size={18} />
                    </Button>
                </div>
            </div>
            {isOpenItemDetails && (
                <InstanceDetails
                    onClose={() => setIsOpenItemDetails((prev) => !prev)}
                    instanceSerialNumber={instanceSerialNumber}
                    unavailablePeriods={unavailablePeriods}
                />
            )}
            {toEdit && (
                <AdminInstanceEdit
                    onClose={() => setToEdit((prev) => !prev)}
                    instanceSerialNumber={instanceSerialNumber}
                />
            )}
            {toDelete && (
                <ModalWindowDelete
                    onClose={() => setToDelete((prev) => !prev)}
                    title={`Delete ${instanceSerialNumber}`}
                    description={`Are you sure you want to delete ${instanceSerialNumber} ?`}
                    note={`Instance "${instanceSerialNumber}" will be
                        deleted permanently.`}
                    deleteHandler={deleteHandler}
                />
            )}
        </>
    );
}

export default AdminItemInstance;
