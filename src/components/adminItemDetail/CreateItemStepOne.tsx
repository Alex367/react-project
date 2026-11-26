import type { ItemDetailsFormValues } from "./itemDetailTypes";
import { useForm } from "react-hook-form";
import ItemDetailsFormFields from "./ItemDetailsFormFields";
import ItemFormActions from "./ItemFormActions";
import { GrFormNextLink } from "react-icons/gr";
import Button from "@/components/ui/Button";

const emptyDefaults: ItemDetailsFormValues = {
    name: "",
    category: "ENTERTAINMENT",
    deliveryTariff: "SMALL",
    currency: "",
    weekly: "",
    monthly: "",
    twoMonths: "",
    threeMonths: "",
    installationCost: "",
    description: "",
};

/**
 * Details step of the create-item flow. It only collects values — the item is
 * sent in a single request from the instances step.
 */
function CreateItemStepOne({
    defaultValues,
    onSubmitDetails,
    onCancel,
}: Readonly<{
    defaultValues: ItemDetailsFormValues | null;
    onSubmitDetails: (values: ItemDetailsFormValues) => void;
    onCancel: () => void;
}>) {
    const {
        register,
        handleSubmit,
        control,
        getValues,
        trigger,
        getFieldState,
        setFocus,
        formState: { errors, isValid },
    } = useForm<ItemDetailsFormValues>({
        mode: "onChange",
        shouldFocusError: true,
        defaultValues: defaultValues ?? emptyDefaults,
    });

    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmitDetails)}>
            <ItemDetailsFormFields
                register={register}
                control={control}
                errors={errors}
                getFieldState={getFieldState}
                getValues={getValues}
                trigger={trigger}
                setFocus={setFocus}
            />

            <ItemFormActions
                secondary={
                    <Button variant="ghost" onPress={onCancel}>
                        Cancel
                    </Button>
                }
                primary={
                    <Button type="submit" isDisabled={!isValid} endContent={<GrFormNextLink className="h-5 w-5" />}>
                        Continue
                    </Button>
                }
            />
        </form>
    );
}

export default CreateItemStepOne;
