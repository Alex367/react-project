import type { ItemDetailsFormControl } from "./itemDetailTypes";
import { basicFields, pricingFields } from "./itemFormFields";
import { useState } from "react";
import ItemFormSectionHeader from "./ItemFormSectionHeader";
import ItemDetailsField from "./ItemDetailsField";
import { cx } from "@/components/ui/cx";

/**
 * Field layout of the details step, shared by the create and update item forms.
 * The two columns stretch to the same height, which is what lets the description
 * run down to the last pricing row.
 */
function ItemDetailsFormFields(props: Readonly<ItemDetailsFormControl>) {
    // Expanding the description widens its column over the whole form and pushes
    // pricing to the row below, so editing happens on a full-width surface.
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

    return (
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
            <div className={cx("flex flex-col", isDescriptionExpanded && "lg:col-span-2")}>
                <ItemFormSectionHeader title="Basic information" />
                <div className="flex flex-1 flex-col gap-3">
                    {basicFields.map((field) => (
                        <ItemDetailsField
                            key={field.name}
                            field={field}
                            {...props}
                            isExpanded={isDescriptionExpanded}
                            onToggleExpand={() => setIsDescriptionExpanded((prev) => !prev)}
                        />
                    ))}
                </div>
            </div>

            <div className="flex flex-col">
                <ItemFormSectionHeader title="Pricing options" dotColor="bg-success" />
                <div className="flex flex-col gap-3">
                    <ItemDetailsField field={pricingFields[0]} {...props} />

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {pricingFields.slice(1).map((field) => (
                            <ItemDetailsField key={field.name} field={field} {...props} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ItemDetailsFormFields;
