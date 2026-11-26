import { Input } from "@heroui/react";
import Button from "@/components/ui/Button";
import { useState } from "react";
import { AiOutlineEdit } from "react-icons/ai";
import { useUpdateInstanceSerialNumber } from "@/hooks/useUpdateInstanceSerialNumber";
import AppModal from "@/components/ui/AppModal";

function AdminInstanceEdit({
    instanceSerialNumber,
    onClose,
}: Readonly<{
    instanceSerialNumber: string;
    onClose: () => void;
}>) {
    const { updateInstanceSerialNumber } = useUpdateInstanceSerialNumber();
    const [serialNumberName, setSerialNumberName] = useState(instanceSerialNumber ?? "");

    const nameStatus = serialNumberName !== instanceSerialNumber;

    return (
        <AppModal isOpen onClose={onClose} size="sm" title={instanceSerialNumber}>
            <div className="p-5">
                <Input
                    label="Serial number"
                    labelPlacement="outside"
                    placeholder="Enter instance name"
                    value={serialNumberName}
                    onValueChange={setSerialNumberName}
                    variant="bordered"
                    startContent={<AiOutlineEdit className="text-default-400" size={18} />}
                    classNames={{
                        label: "input-field-label",
                        input: "input-field",
                        inputWrapper: "input-field-wrapper",
                    }}
                />
            </div>

            <div className="flex gap-2.5 justify-end px-6 pt-4 pb-5 border-t border-divider">
                <Button
                    isDisabled={!nameStatus}
                    onPress={() => {
                        updateInstanceSerialNumber({
                            currentSerialNumber: instanceSerialNumber,
                            newSerialNumber: serialNumberName,
                        });
                        onClose?.();
                    }}
                >
                    Rename
                </Button>
                <Button variant="secondary" onPress={onClose}>
                    Cancel
                </Button>
            </div>
        </AppModal>
    );
}

export default AdminInstanceEdit;
