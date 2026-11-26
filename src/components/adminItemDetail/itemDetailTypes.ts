import type * as api from "@/api/shared/schema";
import type {
    Control,
    FieldErrors,
    UseFormGetFieldState,
    UseFormGetValues,
    UseFormRegister,
    UseFormSetFocus,
    UseFormTrigger,
} from "react-hook-form";

/** KPI value shown on an instance badge: a ratio, or "-" when unavailable. */
export type InstanceKpi = number | string;

export interface DateRangeProps {
    startDate: string;
    endDate: string;
}

/**
 * Buckets the instance calendar fills from unavailable periods.
 */
export type CalendarBuckets = {
    booked: { from: Date; to: Date }[];
    bookedSingle: Date[];
    bookedStart: Date[];
    bookedEnd: Date[];
    pending: { from: Date; to: Date }[];
    pendingSingle: Date[];
    pendingStart: Date[];
    pendingEnd: Date[];
    maintenance: { from: Date; to: Date }[];
    maintenanceSingle: Date[];
    maintenanceStart: Date[];
    maintenanceEnd: Date[];
};

/** Details step of the item form; shared by the create and update flows. */
export interface ItemDetailsFormValues {
    name: string;
    category: api.ItemCategoryEnum;
    deliveryTariff: api.DeliveryTariffEnum;
    currency: string;
    weekly: string;
    monthly: string;
    twoMonths: string;
    threeMonths: string;
    installationCost: string;
    description: string;
}

export interface ItemDetailsFieldSpec {
    name: keyof ItemDetailsFormValues;
    label: string;
    placeholder?: string;
    type?: string;
    required?: boolean;
    options?: { key: string; label: string }[];
}

/** The react-hook-form handles the details step hands down to every field it renders. */
export interface ItemDetailsFormControl {
    register: UseFormRegister<ItemDetailsFormValues>;
    control: Control<ItemDetailsFormValues>;
    errors: FieldErrors<ItemDetailsFormValues>;
    getFieldState: UseFormGetFieldState<ItemDetailsFormValues>;
    getValues: UseFormGetValues<ItemDetailsFormValues>;
    trigger: UseFormTrigger<ItemDetailsFormValues>;
    setFocus: UseFormSetFocus<ItemDetailsFormValues>;
}
