import type { ItemDetailsFormValues } from "./itemDetailTypes";
import type * as api from "@/api/shared/schema";
import { useForm } from "react-hook-form";
import ItemDetailsFormFields from "./ItemDetailsFormFields";
import ItemFormActions from "./ItemFormActions";
import { useUpdateItem } from "@/hooks/useUpdateItem";
import { enqueueSnackbar } from "notistack";
import { useQueryClient } from "@tanstack/react-query";
import { GrFormNextLink } from "react-icons/gr";
import AppButton from "@/components/ui/Button";

function UpdateItemStepOne({
    itemData,
    setStep,
}: Readonly<{
    itemData: api.ItemResponseDto;
    setStep: (n: number) => void;
}>) {
    const { updateItem } = useUpdateItem();
    const itemInfoData = useQueryClient();

    const {
        register,
        handleSubmit,
        control,
        getValues,
        trigger,
        getFieldState,
        setFocus,
        formState: { errors, isDirty, isValid },
    } = useForm<ItemDetailsFormValues>({
        mode: "onChange",
        shouldFocusError: true,
        defaultValues: {
            name: itemData?.name || "",
            category: itemData?.category || "",
            deliveryTariff: itemData?.deliveryTariff || "",
            currency: itemData?.pricings?.[0]?.currency || "",
            weekly: itemData?.pricings?.[0]?.pricePerWeek || "",
            monthly: itemData?.pricings?.[0]?.pricePerMonth || "",
            twoMonths: itemData?.pricings?.[0]?.pricePerTwoMonths || "",
            threeMonths: itemData?.pricings?.[0]?.pricePerThreeMonths || "",
            installationCost: itemData?.pricings?.[0]?.installationCost || "",
            description: itemData?.description || "",
        } as ItemDetailsFormValues,
    });

    function submitHandler(data: ItemDetailsFormValues) {
        updateItem(
            {
                name: data.name,
                description: data.description,
                category: data.category,
                deliveryTariff: data.deliveryTariff,
                pricings: [
                    {
                        currency: data.currency as api.CurrencyEnum,
                        pricePerWeek: data.weekly,
                        pricePerMonth: data.monthly,
                        pricePerTwoMonths: data.twoMonths,
                        pricePerThreeMonths: data.threeMonths,
                        installationCost: data.installationCost,
                    },
                ],
            },
            {
                onSuccess: async () => {
                    enqueueSnackbar("Updated successfully", { variant: "success", autoHideDuration: 1000 });
                    await itemInfoData.invalidateQueries({
                        queryKey: ["itemInfo"],
                    });
                    setStep(2);
                },
            },
        );
    }

    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(submitHandler)}>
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
                    <AppButton
                        variant="ghost"
                        onPress={() => setStep(2)}
                        endContent={<GrFormNextLink className="h-5 w-5" />}
                    >
                        Skip
                    </AppButton>
                }
                primary={
                    <AppButton type="submit" isDisabled={!isDirty || !isValid}>
                        Save and Continue
                    </AppButton>
                }
            />
        </form>
    );
}

export default UpdateItemStepOne;
