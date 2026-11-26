/**
 * Publishes visual-viewport metrics as CSS custom properties on <html>, so the
 * layout can dodge the on-screen keyboard without re-rendering React.
 *
 * iOS splits the keyboard between covering the layout viewport and panning it,
 * depending on whether the page scrolls — hence two separate length tokens:
 *
 *   --vv-height              visible viewport height
 *   --vv-offset-top          how far the viewport is panned down
 *   --vv-obstruction-bottom  covered from below; pad by this
 *   --vv-safe-height         room from the viewport top; cap heights by this
 *
 * Invariant: safe-height - obstruction = height. Pinch-zoom reports a
 * keyboard-free viewport, so zooming never shifts layout.
 * Consumed through the `kb-*` / `vv` Tailwind tokens (tailwind.config.mjs).
 */
const FOCUS_POLL_MS = 800;

/** Input types that open neither a keyboard nor a picker. */
const SILENT_INPUT_TYPES = new Set([
    "button",
    "checkbox",
    "color",
    "file",
    "hidden",
    "image",
    "radio",
    "range",
    "reset",
    "submit",
]);

export function raisesKeyboard(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    // Selects count: iOS shows a picker wheel that obstructs just like a keyboard.
    if (target.isContentEditable || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
        return true;
    }
    return target instanceof HTMLInputElement && !SILENT_INPUT_TYPES.has(target.type);
}

export function initVisualViewportUnits(): () => void {
    const viewport = window.visualViewport;
    if (!viewport) return () => {};

    const root = document.documentElement;
    const names = ["--vv-height", "--vv-offset-top", "--vv-obstruction-bottom", "--vv-safe-height"] as const;
    let frame = 0;
    let pollUntil = 0;

    const apply = (name: string, value: number) => {
        const next = `${Math.max(0, Math.round(value))}px`;
        // Unchanged writes are skipped: every write invalidates styles page-wide.
        if (root.style.getPropertyValue(name) !== next) root.style.setProperty(name, next);
    };

    const update = () => {
        // Pinch-zoom shrinks and pans the viewport like a keyboard would; reporting
        // the layout viewport instead keeps every token neutral while zoomed.
        const zoomed = viewport.scale > 1.01;
        const height = zoomed ? window.innerHeight : viewport.height;
        const offsetTop = zoomed ? 0 : viewport.offsetTop;
        apply(names[0], height);
        apply(names[1], offsetTop);
        apply(names[2], window.innerHeight - height - offsetTop);
        apply(names[3], window.innerHeight - offsetTop);
    };

    const schedule = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            update();
            if (performance.now() < pollUntil) schedule();
        });
    };

    // iOS reports the keyboard late, and on the way out sometimes not at all, so
    // both ends of a field's focus open a short sampling window.
    const onFocusChange = (event: FocusEvent) => {
        if (!raisesKeyboard(event.target)) return;
        pollUntil = performance.now() + FOCUS_POLL_MS;
        schedule();
    };

    update();
    viewport.addEventListener("resize", schedule);
    viewport.addEventListener("scroll", schedule);
    // Safari collapses its toolbars without a visualViewport event; innerHeight
    // feeds the obstruction math, so window resize must retrigger it too.
    window.addEventListener("resize", schedule);
    document.addEventListener("focusin", onFocusChange);
    document.addEventListener("focusout", onFocusChange);

    return () => {
        viewport.removeEventListener("resize", schedule);
        viewport.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        document.removeEventListener("focusin", onFocusChange);
        document.removeEventListener("focusout", onFocusChange);
        pollUntil = 0;
        if (frame) cancelAnimationFrame(frame);
        for (const name of names) root.style.removeProperty(name);
    };
}
