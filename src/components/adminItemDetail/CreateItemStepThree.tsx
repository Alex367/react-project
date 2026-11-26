import type * as api from "@/api/shared/schema";
import type { ItemDetailsFormValues } from "./itemDetailTypes";
import { useState } from "react";
import { Input } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { AiOutlinePlus } from "react-icons/ai";
import { GrFormPreviousLink } from "react-icons/gr";
import { RiCloseLine } from "react-icons/ri";
import { useCreateItem } from "@/hooks/useCreateItem";
import ItemFormSectionHeader from "./ItemFormSectionHeader";
import ItemFormActions from "./ItemFormActions";
import Button from "@/components/ui/Button";

/**
 * Instances step of the create-item flow, and the single point where the item
 * is sent: details, images and serial numbers go out in one request.
 */
function CreateItemStepThree({
    details,
    images,
    defaultInstances,
    onInstancesChange,
    onBack,
    onClose,
}: Readonly<{
    details: ItemDetailsFormValues;
    images: File[];
    defaultInstances: string[];
    onInstancesChange: (instances: string[]) => void;
    onBack: () => void;
    onClose: () => void;
}>) {
    const { adminCreateNewItem, isPending } = useCreateItem();
    const queryClient = useQueryClient();

    const [instances, setInstances] = useState<string[]>(defaultInstances);
    const [newInstanceName, setNewInstanceName] = useState("");

    function addInstanceHandler() {
        const trimmed = newInstanceName.trim();
        if (!trimmed || instances.includes(trimmed)) return;

        const updated = [...instances, trimmed];
        setInstances(updated);
        onInstancesChange(updated);
        setNewInstanceName("");
    }

    function removeInstanceHandler(index: number) {
        const updated = instances.filter((_, i) => i !== index);
        setInstances(updated);
        onInstancesChange(updated);
    }

    function submitHandler() {
        adminCreateNewItem(
            {
                dto: {
                    name: details.name,
                    description: details.description,
                    category: details.category,
                    deliveryTariff: details.deliveryTariff,
                    pricings: [
                        {
                            currency: details.currency as api.CurrencyEnum,
                            pricePerWeek: details.weekly,
                            pricePerMonth: details.monthly,
                            pricePerTwoMonths: details.twoMonths,
                            pricePerThreeMonths: details.threeMonths,
                            installationCost: details.installationCost,
                        },
                    ],
                    instances,
                },
                files: images,
            },
            {
                onSuccess: async () => {
                    enqueueSnackbar("Item created successfully", { variant: "success", autoHideDuration: 1000 });
                    await queryClient.invalidateQueries({ queryKey: ["product"] });
                    await queryClient.invalidateQueries({ queryKey: ["categoryCounts"] });
                    await queryClient.invalidateQueries({ queryKey: ["itemInfo"] });
                    await queryClient.invalidateQueries({ queryKey: ["analyticsData"] });
                    await queryClient.invalidateQueries({ queryKey: ["intanceKPI"] });
                    onClose();
                },
            },
        );
    }

    return (
        <div className="flex flex-col gap-4">
            <ItemFormSectionHeader title="Item instances" dotColor="bg-success" />

            <div className="flex flex-col items-center gap-4 md:flex-row md:items-end">
                <Input
                    label="Serial Number"
                    labelPlacement="outside"
                    placeholder="Enter serial number"
                    value={newInstanceName}
                    onValueChange={setNewInstanceName}
                    variant="bordered"
                    classNames={{
                        label: "input-field-label",
                        input: "input-field",
                        inputWrapper: "input-field-wrapper",
                    }}
                />
                <div className="w-full md:w-auto">
                    <Button
                        variant="secondary"
                        className="w-full md:w-auto"
                        onPress={addInstanceHandler}
                        isDisabled={!newInstanceName.trim()}
                        startContent={<AiOutlinePlus size={18} />}
                    >
                        Add Instance
                    </Button>
                </div>
            </div>

            <div>
                <div className="mb-2 flex items-center gap-2">
                    <h3 className="input-field-label">Instances to create</h3>
                    <span className="rounded-full bg-content2 px-2 py-0.5 text-[10px] font-medium tabular-nums text-foreground">
                        {instances.length}
                    </span>
                </div>
                <div className="h-[220px] overflow-y-auto rounded-large border border-divider bg-content2 p-1.5">
                    {instances.length === 0 ? (
                        <div className="flex h-full items-center justify-center px-4 text-center text-xs text-foreground-500">
                            No serial numbers added yet.
                        </div>
                    ) : (
                        <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                            {instances.map((sn, index) => (
                                <li
                                    key={sn}
                                    className="flex items-center justify-between rounded-medium border border-divider bg-content1 px-2 py-2"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-content2 text-[10px] font-semibold text-foreground-600">
                                            {index + 1}
                                        </span>
                                        <span className="truncate text-sm font-medium text-foreground">{sn}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeInstanceHandler(index)}
                                        className="px-1 text-foreground-400 transition-colors hover:text-danger"
                                        aria-label={`Remove ${sn}`}
                                    >
                                        <RiCloseLine className="h-4 w-4" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <ItemFormActions
                secondary={
                    <Button variant="ghost" onPress={onBack} startContent={<GrFormPreviousLink className="h-5 w-5" />}>
                        Back
                    </Button>
                }
                primary={
                    <Button onPress={submitHandler} isLoading={isPending} isDisabled={instances.length === 0}>
                        Create Item
                    </Button>
                }
            />
        </div>
    );
}

export default CreateItemStepThree;
