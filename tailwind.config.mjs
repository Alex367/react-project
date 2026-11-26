import { heroui } from "@heroui/react";
import plugin from "tailwindcss/plugin";

/**
 * Design tokens — single source of truth for the whole UI.
 */
const ink = {
    50: "#fafafa",
    100: "#f4f4f5",
    200: "#e4e4e7",
    300: "#d4d4d8",
    400: "#a1a1aa",
    500: "#71717a",
    600: "#52525b",
    700: "#3f3f46",
    800: "#27272a",
    900: "#18181b",
};

const inkInverted = {
    50: "#18181b",
    100: "#27272a",
    200: "#3f3f46",
    300: "#52525b",
    400: "#71717a",
    500: "#a1a1aa",
    600: "#d4d4d8",
    700: "#e4e4e7",
    800: "#f4f4f5",
    900: "#fafafa",
};

/**
 * Builds a HeroUI colour scale from its ten shades, lightest (50) to darkest (900),
 * plus the solid fill and the text that sits on it. Every status palette below is
 * the same shape, so the shape lives here once instead of in each of them.
 */
const ramp = ([s50, s100, s200, s300, s400, s500, s600, s700, s800, s900], { DEFAULT, foreground }) => ({
    50: s50,
    100: s100,
    200: s200,
    300: s300,
    400: s400,
    500: s500,
    600: s600,
    700: s700,
    800: s800,
    900: s900,
    DEFAULT,
    foreground,
});

/**
 * Every status palette, both themes, in one table. Each entry lists its ten shades
 * lightest-to-darkest, the solid fill, and the text that sits on that fill. The dark
 * ramps are not a mechanical inversion of the light ones — they start a stop darker —
 * so both are spelled out rather than derived.
 */
const palettes = {
    success: {
        light: {
            stops: [
                "#f0fdf4",
                "#dcfce7",
                "#bbf7d0",
                "#86efac",
                "#4ade80",
                "#22c55e",
                "#16a34a",
                "#15803d",
                "#166534",
                "#14532d",
            ],
            DEFAULT: "#16a34a",
            foreground: "#ffffff",
        },
        dark: {
            stops: [
                "#052e16",
                "#14532d",
                "#166534",
                "#15803d",
                "#16a34a",
                "#22c55e",
                "#4ade80",
                "#86efac",
                "#bbf7d0",
                "#dcfce7",
            ],
            DEFAULT: "#22c55e",
            foreground: "#052e16",
        },
    },
    warning: {
        light: {
            stops: [
                "#fffbeb",
                "#fef3c7",
                "#fde68a",
                "#fcd34d",
                "#fbbf24",
                "#f59e0b",
                "#d97706",
                "#b45309",
                "#92400e",
                "#78350f",
            ],
            DEFAULT: "#f59e0b",
            foreground: "#451a03",
        },
        dark: {
            stops: [
                "#451a03",
                "#78350f",
                "#92400e",
                "#b45309",
                "#d97706",
                "#f59e0b",
                "#fbbf24",
                "#fcd34d",
                "#fde68a",
                "#fef3c7",
            ],
            DEFAULT: "#f59e0b",
            foreground: "#451a03",
        },
    },
    danger: {
        light: {
            stops: [
                "#fef2f2",
                "#fee2e2",
                "#fecaca",
                "#fca5a5",
                "#f87171",
                "#ef4444",
                "#dc2626",
                "#b91c1c",
                "#991b1b",
                "#7f1d1d",
            ],
            DEFAULT: "#dc2626",
            foreground: "#ffffff",
        },
        dark: {
            stops: [
                "#450a0a",
                "#7f1d1d",
                "#991b1b",
                "#b91c1c",
                "#dc2626",
                "#ef4444",
                "#f87171",
                "#fca5a5",
                "#fecaca",
                "#fee2e2",
            ],
            DEFAULT: "#ef4444",
            foreground: "#450a0a",
        },
    },
    // Purple; lives in HeroUI's `secondary` slot so the kit generates its classes.
    secondary: {
        light: {
            stops: [
                "#faf5ff",
                "#f3e8ff",
                "#e9d5ff",
                "#d8b4fe",
                "#c084fc",
                "#a855f7",
                "#9333ea",
                "#7e22ce",
                "#6b21a8",
                "#581c87",
            ],
            DEFAULT: "#9333ea",
            foreground: "#ffffff",
        },
        dark: {
            stops: [
                "#581c87",
                "#6b21a8",
                "#7e22ce",
                "#9333ea",
                "#a855f7",
                "#c084fc",
                "#d8b4fe",
                "#e9d5ff",
                "#f3e8ff",
                "#faf5ff",
            ],
            DEFAULT: "#c084fc",
            foreground: "#581c87",
        },
    },
};

/** Builds one theme's status colours from the table above. */
const statusColors = (mode) =>
    Object.fromEntries(
        Object.entries(palettes).map(([name, palette]) => [name, ramp(palette[mode].stops, palette[mode])]),
    );

/**
 * Keyboard-aware lengths, fed by src/util/VisualViewportUnits.ts.
 * `kb` is what the on-screen keyboard covers; `kb-N` adds spacing step N on top.
 */
const keyboard = "var(--vv-obstruction-bottom, 0px)";
const keyboardSpacing = {
    kb: keyboard,
    "kb-4": `calc(1rem + ${keyboard})`,
    "kb-5": `calc(1.25rem + ${keyboard})`,
    "kb-6": `calc(1.5rem + ${keyboard})`,
};

/** @type {import('tailwindcss').Config} */
export default {
    content: ["./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            fontFamily: {
                sans: [
                    "Inter",
                    "-apple-system",
                    "BlinkMacSystemFont",
                    "Segoe UI",
                    "Roboto",
                    "Helvetica Neue",
                    "Arial",
                    "sans-serif",
                ],
            },
            // Type scale 12/14/16/18/20/24/30/36/48 with explicit leading.
            fontSize: {
                xs: ["0.75rem", { lineHeight: "1rem" }],
                sm: ["0.875rem", { lineHeight: "1.25rem" }],
                base: ["1rem", { lineHeight: "1.5rem" }],
                lg: ["1.125rem", { lineHeight: "1.75rem" }],
                xl: ["1.25rem", { lineHeight: "1.75rem" }],
                "2xl": ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em" }],
                "3xl": ["1.875rem", { lineHeight: "2.25rem", letterSpacing: "-0.02em" }],
                "4xl": ["2.25rem", { lineHeight: "2.5rem", letterSpacing: "-0.02em" }],
                "5xl": ["3rem", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
            },
            colors: {
                // Status color HeroUI does not provide; variables defined in index.css.
                info: {
                    50: "rgb(var(--eq-info-50) / <alpha-value>)",
                    100: "rgb(var(--eq-info-100) / <alpha-value>)",
                    200: "rgb(var(--eq-info-200) / <alpha-value>)",
                    500: "rgb(var(--eq-info-500) / <alpha-value>)",
                    600: "rgb(var(--eq-info-600) / <alpha-value>)",
                    700: "rgb(var(--eq-info-700) / <alpha-value>)",
                    DEFAULT: "rgb(var(--eq-info-600) / <alpha-value>)",
                    foreground: "rgb(var(--eq-info-foreground) / <alpha-value>)",
                },
            },
            zIndex: {
                // Above HeroUI's in-content z-10/z-20 (Image, Button) so cards scroll under the bar.
                nav: "30",
                overlay: "40",
                modal: "50",
                toast: "60",
            },
            transitionDuration: {
                fast: "150ms",
                DEFAULT: "200ms",
                slow: "300ms",
            },
            spacing: keyboardSpacing,
            // `top-vv` pins a surface to the viewport top while iOS pans the page.
            inset: { vv: "var(--vv-offset-top, 0px)" },
            height: { vv: "var(--vv-height, 100dvh)" },
            // Tallest a floating surface may be: visible height less the 1.5rem gutter.
            maxHeight: { "vv-safe": "calc(var(--vv-safe-height, 100dvh) - 1.5rem)" },
        },
    },
    darkMode: "class",
    plugins: [
        plugin(({ addVariant }) => {
            addVariant("short", "@media (max-height: 500px)");
        }),
        heroui({
            layout: {
                // rounded-small / rounded-medium / rounded-large
                radius: {
                    small: "0.5rem",
                    medium: "0.75rem",
                    large: "1rem",
                },
                // shadow-small / shadow-medium / shadow-large
                boxShadow: {
                    small: "0 1px 2px 0 rgb(24 24 27 / 0.04), 0 1px 3px 0 rgb(24 24 27 / 0.06)",
                    medium: "0 2px 8px -2px rgb(24 24 27 / 0.08), 0 6px 20px -6px rgb(24 24 27 / 0.06)",
                    large: "0 10px 30px -12px rgb(24 24 27 / 0.25)",
                },
                dividerWeight: "1px",
                disabledOpacity: 0.5,
            },
            themes: {
                light: {
                    colors: {
                        background: "#f7f7f8",
                        foreground: { ...ink, DEFAULT: "#18181b" },
                        content1: "#ffffff",
                        content2: "#f4f4f5",
                        content3: "#e4e4e7",
                        content4: "#d4d4d8",
                        divider: "rgba(24, 24, 27, 0.08)",
                        focus: "#2563eb",
                        default: { ...ink, DEFAULT: "#e4e4e7", foreground: "#18181b" },
                        primary: { ...ink, DEFAULT: "#18181b", foreground: "#ffffff" },
                        ...statusColors("light"),
                    },
                },
                dark: {
                    colors: {
                        background: "#09090b",
                        foreground: { ...inkInverted, DEFAULT: "#fafafa" },
                        content1: "#18181b",
                        content2: "#27272a",
                        content3: "#3f3f46",
                        content4: "#52525b",
                        divider: "rgba(250, 250, 250, 0.12)",
                        focus: "#3b82f6",
                        default: { ...inkInverted, DEFAULT: "#3f3f46", foreground: "#fafafa" },
                        primary: { ...inkInverted, DEFAULT: "#fafafa", foreground: "#18181b" },
                        ...statusColors("dark"),
                    },
                },
            },
        }),
    ],
};
