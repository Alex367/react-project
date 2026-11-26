import type { ItemDetailsFieldSpec } from "./itemDetailTypes";

/** Field specs for the details step; shared by the create and update item forms. */
export const basicFields: ItemDetailsFieldSpec[] = [
    {
        name: "name",
        label: "Name",
        type: "text",
        placeholder: "Enter item name",
        required: true,
    },
    {
        name: "category",
        label: "Category",
        type: "select",
        placeholder: "Select Category",
        required: true,
        options: [
            { key: "ENTERTAINMENT", label: "ENTERTAINMENT" },
            { key: "WORKSPACE", label: "WORKSPACE" },
            { key: "KITCHEN", label: "KITCHEN" },
            { key: "HOUSEHOLD", label: "HOUSEHOLD" },
            { key: "CLIMATE", label: "CLIMATE" },
            { key: "FITNESS", label: "FITNESS" },
        ],
    },
    {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Enter a detailed description of the item...",
        required: true,
    },
];

export const pricingFields: ItemDetailsFieldSpec[] = [
    {
        name: "currency",
        label: "Currency",
        type: "select",
        placeholder: "Select Currency",
        required: true,
        options: [
            { key: "IDR", label: "IDR" },
            { key: "USD", label: "USD" },
            { key: "EUR", label: "EUR" },
        ],
    },
    {
        name: "weekly",
        label: "Weekly",
        type: "number",
        placeholder: "Weekly price",
        required: true,
    },
    {
        name: "monthly",
        label: "Monthly",
        type: "number",
        placeholder: "Monthly price",
        required: true,
    },
    {
        name: "twoMonths",
        label: "Two months",
        type: "number",
        placeholder: "Two months",
        required: true,
    },
    {
        name: "threeMonths",
        label: "Three months",
        type: "number",
        placeholder: "Three months",
        required: true,
    },
    {
        name: "deliveryTariff",
        label: "Delivery Tariff",
        type: "select",
        placeholder: "Select Delivery",
        required: true,
        options: [
            { key: "SMALL", label: "SMALL" },
            { key: "MEDIUM", label: "MEDIUM" },
            { key: "LARGE", label: "LARGE" },
        ],
    },
    {
        name: "installationCost",
        label: "Installation Cost",
        type: "number",
        placeholder: "Installation Cost",
        required: false,
    },
];

export const priceChain: ItemDetailsFieldSpec[] = ["weekly", "monthly", "twoMonths", "threeMonths"]
    .map((name) => pricingFields.find((field) => field.name === name))
    .filter((field) => field !== undefined);
