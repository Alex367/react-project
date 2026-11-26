import { Input } from "@heroui/react";
import Button from "@/components/ui/Button";
import { AiOutlinePlus } from "react-icons/ai";
import AppModal from "@/components/ui/AppModal";
import { useState } from "react";
import { useCreateNewInstance } from "@/hooks/useCreateNewInstance";
import { enqueueSnackbar } from "notistack";
import { useQueryClient } from "@tanstack/react-query";
import CreateInstanceTitle from "./CreateInstanceTitle";
import CreateInstanceList from "./CreateInstanceList";

function CreateInstance({ onClose, itemName }: Readonly<{ onClose: () => void; itemName: string }>) {
    const { adminCreateNewInstance } = useCreateNewInstance();
    const itemDetailsData = useQueryClient();

    const [savedItems, setSavedItems] = useState<string[]>([]);
    const [newInstanceName, setNewInstanceName] = useState("");

    function createInstanceHandler() {
        adminCreateNewInstance(
            { name: itemName, serialNumber: newInstanceName },
            {
                onSuccess: async () => {
                    setSavedItems((prev) => [...prev, newInstanceName]);
                    enqueueSnackbar("Instance created.", { variant: "success", autoHideDuration: 1000 });
                    await itemDetailsData.invalidateQueries({
                        queryKey: ["itemInfo"],
                    });
                    await itemDetailsData.invalidateQueries({
                        queryKey: ["analyticsData"],
                    });
                    await itemDetailsData.invalidateQueries({
                        queryKey: ["intanceKPI"],
                    });
                },
            },
        );
    }

    return (
        <AppModal isOpen onClose={onClose} size="2xl" title={`Create Instance`}>
            <div className="px-6 py-6 flex flex-col gap-4">
                <CreateInstanceTitle itemName={itemName} />

                <div className="flex flex-col gap-4 items-center md:flex-row md:items-end">
                    <Input
                        label="Serial Number"
                        labelPlacement="outside"
                        placeholder="Enter serial number"
                        onValueChange={(value) => {
                            setNewInstanceName(value);
                        }}
                        variant="bordered"
                        classNames={{
                            label: "input-field-label",
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                    />
                    <div className="w-full md:w-auto">
                        <Button
                            size="lg"
                            className="w-full"
                            onPress={createInstanceHandler}
                            isDisabled={!newInstanceName.trim()}
                            startContent={<AiOutlinePlus size={18} />}
                        >
                            Add Instance
                        </Button>
                    </div>
                </div>

                <CreateInstanceList savedItems={savedItems} />

                <div className="flex flex-col gap-4 justify-between items-center pt-6 border-t border-divider md:flex-row">
                    <span className="text-xs text-default-500 font-normal">New instance for the item {itemName}</span>
                    <div className="flex gap-2.5">
                        <Button variant="secondary" onPress={onClose}>
                            Close
                        </Button>
                    </div>
                </div>
            </div>
        </AppModal>
    );
}

export default CreateInstance;
