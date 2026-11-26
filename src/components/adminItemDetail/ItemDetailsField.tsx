import type { ItemDetailsFieldSpec, ItemDetailsFormControl, ItemDetailsFormValues } from "./itemDetailTypes";
import type { RegisterOptions } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@heroui/react";
import { useEffect, useRef } from "react";
import { RiArrowDropDownLine } from "react-icons/ri";
import { TbArrowsDiagonal, TbArrowsDiagonalMinimize2 } from "react-icons/tb";
import { cx } from "@/components/ui/cx";
import { priceChain } from "./itemFormFields";

const COMPACT_INPUT_WRAPPER = "input-field-wrapper !h-10";

type ItemDetailsRules = RegisterOptions<ItemDetailsFormValues, keyof ItemDetailsFormValues>;

/**
 * Cross-field rules for a price field: it must stay above its predecessor in the
 * chain and below its successor. A neighbour that is still empty is skipped, so
 * the rules do not fire while the form is being filled in. Editing a field
 * re-validates the neighbours it was compared against.
 */
function priceChainRules(
    field: ItemDetailsFieldSpec,
    getValues: ItemDetailsFormControl["getValues"],
    trigger: ItemDetailsFormControl["trigger"],
): ItemDetailsRules {
    const position = priceChain.findIndex((step) => step.name === field.name);
    if (position === -1) return {};

    const previous: ItemDetailsFieldSpec | undefined = priceChain[position - 1];
    const next: ItemDetailsFieldSpec | undefined = priceChain[position + 1];
    const neighbours = [previous, next].filter((step) => step !== undefined);

    return {
        validate: (value: unknown) => {
            if (previous && getValues(previous.name) && Number(value) <= Number(getValues(previous.name))) {
                return `${field.label} must be greater than ${previous.label}`;
            }

            if (next && getValues(next.name) && Number(value) >= Number(getValues(next.name))) {
                return `${field.label} must be lower than ${next.label}`;
            }

            return true;
        },
        onChange: () => trigger(neighbours.map((step) => step.name)),
    };
}

function ItemDetailsField({
    field,
    register,
    control,
    errors,
    getFieldState,
    getValues,
    trigger,
    setFocus,
    isExpanded = false,
    onToggleExpand,
}: Readonly<
    ItemDetailsFormControl & {
        field: ItemDetailsFieldSpec;
        /** Textarea fields only: drives the enlarged editing surface. */
        isExpanded?: boolean;
        onToggleExpand?: () => void;
    }
>) {
    const inputInvalid = !!getFieldState(field.name).error;
    const isTextarea = field.type === "textarea";
    const skipFocus = useRef(true);

    useEffect(() => {
        // Resizing moves the field, so put the caret back into it — but not on
        // the initial render, and only for the field that owns the toggle.
        if (!isTextarea || skipFocus.current) {
            skipFocus.current = false;
            return;
        }
        setFocus(field.name);
    }, [isExpanded, isTextarea, field.name, setFocus]);

    const getValidationRules = (): ItemDetailsRules => ({
        ...(field.required ? { required: `${field.label} is required` } : {}),
        ...priceChainRules(field, getValues, trigger),
    });

    function renderTextarea() {
        return (
            <div className={cx("flex flex-col", isExpanded ? "h-[34vh] min-h-[200px] shrink-0" : "flex-1")}>
                <div className="mb-1 flex h-5 items-center justify-between gap-2">
                    <label className={cx("input-field-label", inputInvalid && "!text-danger")} htmlFor={field.name}>
                        {field.label}
                    </label>
                    <button
                        type="button"
                        onClick={onToggleExpand}
                        aria-expanded={isExpanded}
                        aria-controls={field.name}
                        aria-label={isExpanded ? `Collapse ${field.label}` : `Expand ${field.label}`}
                        title={isExpanded ? "Collapse" : "Expand"}
                        className="rounded-small p-1 text-foreground-400 transition-colors hover:bg-content2 hover:text-foreground"
                    >
                        {isExpanded ? (
                            <TbArrowsDiagonalMinimize2 aria-hidden className="h-4 w-4" />
                        ) : (
                            <TbArrowsDiagonal aria-hidden className="h-4 w-4" />
                        )}
                    </button>
                </div>

                <textarea
                    id={field.name}
                    placeholder={field.placeholder}
                    className="native-field min-h-[96px] flex-1 resize-none px-3 py-2"
                    {...register(field.name, getValidationRules())}
                />
            </div>
        );
    }

    return (
        <>
            {field.type === "select" && (
                <Controller
                    name={field.name}
                    control={control}
                    rules={getValidationRules()}
                    render={({ field: selectField, fieldState }) => (
                        <div>
                            {/* block h-5 + mt-1 reproduces the 24px HeroUI reserves above its own
                                outside labels, so native and HeroUI fields share a row cleanly. */}
                            <label
                                className={cx("input-field-label block h-5", fieldState.invalid && "!text-danger")}
                                htmlFor={field.name}
                            >
                                {field.label}
                            </label>

                            <div className="relative">
                                <select
                                    id={field.name}
                                    value={selectField.value || ""}
                                    onChange={(e) => selectField.onChange(e.target.value)}
                                    onBlur={selectField.onBlur}
                                    className={cx(
                                        "native-field mt-1 h-10 appearance-none px-2 pr-10",
                                        selectField.value ? "text-foreground" : "text-foreground-400",
                                    )}
                                >
                                    <option value="" disabled>
                                        {field.placeholder}
                                    </option>
                                    {(field.options ?? []).map((option) => (
                                        <option key={option.key} value={option.key} className="text-foreground">
                                            {field.name === "currency"
                                                ? option.label.toUpperCase()
                                                : option.label
                                                      .toLowerCase()
                                                      .replace(/\b\w/g, (char) => char.toUpperCase())}
                                        </option>
                                    ))}
                                </select>

                                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-foreground-400">
                                    <RiArrowDropDownLine className="h-6 w-6" />
                                </span>
                            </div>
                        </div>
                    )}
                />
            )}

            {isTextarea && renderTextarea()}

            {(field.type === "text" || field.type === "number") && (
                <Input
                    autoComplete="off"
                    label={field.label}
                    labelPlacement="outside"
                    placeholder={field.placeholder}
                    type={field.type}
                    variant="bordered"
                    {...register(field.name, getValidationRules())}
                    isInvalid={inputInvalid}
                    errorMessage={errors[field.name]?.message}
                    classNames={{
                        label: `input-field-label ${inputInvalid ? "!text-danger" : ""}`,
                        input: "input-field",
                        inputWrapper: COMPACT_INPUT_WRAPPER,
                    }}
                />
            )}
        </>
    );
}

export default ItemDetailsField;
