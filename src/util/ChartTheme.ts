/**
 * Recharts passes colours to SVG presentation attributes, where var() does not
 * resolve, so theme variables are read at render time into concrete colors.
 * HeroUI variables hold HSL triplets; the --eq-info ramp holds RGB triplets.
 */
export function themeColor(variable: string, space: "hsl" | "rgb", alpha?: number): string {
    const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    const alphaSuffix = alpha === undefined ? "" : ` / ${alpha}`;
    return `${space}(${value}${alphaSuffix})`;
}

/** Axis ticks and grid lines, in the same ink every chart uses. */
export function chartInk() {
    return {
        axisTick: themeColor("--heroui-foreground", "hsl", 0.55),
        gridLine: themeColor("--heroui-foreground", "hsl", 0.08),
    };
}
