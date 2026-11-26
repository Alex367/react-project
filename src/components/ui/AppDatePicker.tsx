import { DatePicker } from "@heroui/react";
import { parseDate } from "@internationalized/date";
import Button from "./Button";
import { toIsoDate } from "@/util/DateTimeUtils";

/**
 * The one date field for business dates. The native browser picker follows the
 * OS language and its own look; this one stays in the app's locale and design,
 * with Monday weeks and a Today shortcut for the most common answer. The value
 * travels as the API's `YYYY-MM-DD` string; empty means "not chosen". HeroUI's
 * own range validation stays silent: the field turns invalid only with the
 * caller's `errorMessage`, worded for the rule the form actually enforces.
 *
 * "Today" — the shortcut and the future bound alike — is the business day in
 * Bali (`toIsoDate`), the same calendar the backend answers "what day is it"
 * from, whatever timezone the admin's browser sits in.
 */
export default function AppDatePicker({
    label,
    value,
    onChange,
    description,
    disallowFuture = false,
    minValue,
    errorMessage,
}: Readonly<{
    label: string;
    value: string;
    onChange: (value: string) => void;
    description?: string;
    disallowFuture?: boolean;
    /** Earliest selectable day, `YYYY-MM-DD`. */
    minValue?: string;
    errorMessage?: string;
}>) {
    const today = toIsoDate(new Date());

    return (
        <DatePicker
            label={label}
            labelPlacement="outside"
            selectorButtonPlacement="end"
            variant="bordered"
            granularity="day"
            hideTimeZone
            value={value ? parseDate(value) : null}
            onChange={(picked) => onChange(picked ? picked.toString() : "")}
            minValue={minValue ? parseDate(minValue) : undefined}
            maxValue={disallowFuture ? parseDate(today) : undefined}
            firstDayOfWeek="mon"
            isInvalid={Boolean(errorMessage)}
            errorMessage={errorMessage}
            description={description}
            classNames={{ label: "input-field-label", input: "input-field", inputWrapper: "input-field-wrapper" }}
            CalendarBottomContent={
                <div className="flex justify-center px-3 pb-3">
                    <Button size="sm" variant="ghost" className="h-8 w-full text-xs" onPress={() => onChange(today)}>
                        Today
                    </Button>
                </div>
            }
        />
    );
}
