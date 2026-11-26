/**
 * Joins conditional class names (flattens nested arrays, skips falsy values);
 * local stand-in for clsx to avoid a dependency. Accepts unknown so that
 * library class-name types (e.g. HeroUI slot classNames) pass through untyped.
 */
export function cx(...parts: ReadonlyArray<unknown>): string {
    const out: string[] = [];
    for (const part of parts) {
        if (!part) continue;
        if (Array.isArray(part)) {
            const nested = cx(...(part as ReadonlyArray<unknown>));
            if (nested) out.push(nested);
        } else if (typeof part === "string" || typeof part === "number") {
            out.push(String(part));
        }
    }
    return out.join(" ");
}
