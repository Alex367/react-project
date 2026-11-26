import type { ReactNode } from "react";

/**
 * Footer row shared by every step of the create/update item modals. The
 * secondary action always sits left of the primary one on a single line: below
 * sm the two split the row, each keeping room for its own label, above it they
 * shrink to their labels and move to the trailing edge. An optional hint takes
 * the leading edge.
 */
function ItemFormActions({
    hint,
    secondary,
    primary,
}: Readonly<{
    hint?: ReactNode;
    secondary?: ReactNode;
    primary: ReactNode;
}>) {
    return (
        <div className="mt-1 flex flex-col gap-3 border-t border-divider pt-5 sm:flex-row sm:items-center sm:gap-4">
            {hint && <span className="text-xs font-normal text-foreground-500">{hint}</span>}
            <div className="flex items-center justify-end gap-3 sm:ml-auto sm:shrink-0 [&>*]:flex-auto sm:[&>*]:flex-none">
                {secondary}
                {primary}
            </div>
        </div>
    );
}

export default ItemFormActions;
