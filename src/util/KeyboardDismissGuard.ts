import { raisesKeyboard } from "./VisualViewportUnits";

/**
 * Makes Safari's keyboard-dismiss key work inside dialogs.
 *
 * A dialog traps focus, and when focus lands nowhere the trap pulls it back to
 * the field the user just left (@react-aria/focus, useFocusContainment). On iOS
 * that programmatic refocus reopens the keyboard the user asked to close.
 * Parking focus on the dialog itself keeps the trap satisfied — focus never
 * leaves it — but leaves nothing editable focused, so the keyboard stays down.
 */
export function initKeyboardDismissGuard(): () => void {
    const onFocusOut = (event: FocusEvent) => {
        // A named next target is an ordinary focus move; only "focus went nowhere" is ours.
        if (event.relatedTarget !== null) return;
        const field = event.target;
        if (!(field instanceof HTMLElement) || !raisesKeyboard(field)) return;
        // Desktop has no on-screen keyboard, and there the trap's restore is the wanted behaviour.
        if (!window.matchMedia("(pointer: coarse)").matches) return;

        // react-aria gives the dialog tabIndex -1, so it can hold focus itself.
        const dialog = field.closest<HTMLElement>('[role="dialog"]');
        if (dialog?.isConnected) dialog.focus({ preventScroll: true });
    };

    document.addEventListener("focusout", onFocusOut);
    return () => document.removeEventListener("focusout", onFocusOut);
}
