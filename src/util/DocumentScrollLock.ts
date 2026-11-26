/**
 * Pins the document while a full-screen sheet is open.
 *
 * Needed for more than the usual "don't scroll the page behind the modal": while
 * iOS pans for the keyboard it keeps painting the document below the bottom of the
 * layout viewport — the strip the keyboard's accessory bar floats over. `position:
 * fixed` layers are clipped at that edge, so nothing we render can cover it, and a
 * scrollable page shows through beside the bar. Pinning the body leaves no scrolled
 * content to reveal there.
 */
export function lockDocumentScroll(): () => void {
    const scrollY = window.scrollY;
    const { style } = document.body;
    const saved = {
        position: style.position,
        top: style.top,
        left: style.left,
        right: style.right,
        width: style.width,
    };

    style.position = "fixed";
    style.top = `${-scrollY}px`;
    style.left = "0";
    style.right = "0";
    style.width = "100%";

    return () => {
        Object.assign(style, saved);
        window.scrollTo(0, scrollY);
    };
}
