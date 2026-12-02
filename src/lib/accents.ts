import type { AccentColor } from "../types/habit";

export interface AccentStyle {
  label: string;
  /** Soft fill for stone / ring */
  glow: string;
  /** Solid accent for buttons & filled stones */
  solid: string;
  /** Soft bg tint on cards */
  soft: string;
  /** Border tint */
  border: string;
  /** Ring color for hold button */
  ring: string;
  /** Text highlight */
  text: string;
  /** Hex values for SVG graphs */
  hex: string;
  hexSoft: string;
}

/** Green + white botanical accent tokens used across cards, stones & SVG charts */
export const ACCENT_STYLES: Record<AccentColor, AccentStyle> = {
  emerald: {
    label: "Emerald",
    glow: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.45)]",
    solid: "bg-emerald-600",
    soft: "bg-emerald-50",
    border: "border-emerald-300",
    ring: "stroke-emerald-600",
    text: "text-emerald-700",
    hex: "#059669",
    hexSoft: "rgba(5, 150, 105, 0.16)",
  },
  mint: {
    label: "Mint",
    glow: "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.45)]",
    solid: "bg-green-600",
    soft: "bg-green-50",
    border: "border-green-300",
    ring: "stroke-green-600",
    text: "text-green-700",
    hex: "#16a34a",
    hexSoft: "rgba(22, 163, 74, 0.16)",
  },
  lime: {
    label: "Lime",
    glow: "bg-lime-500 shadow-[0_0_8px_rgba(132,204,22,0.45)]",
    solid: "bg-lime-600",
    soft: "bg-lime-50",
    border: "border-lime-300",
    ring: "stroke-lime-600",
    text: "text-lime-700",
    hex: "#65a30d",
    hexSoft: "rgba(101, 163, 13, 0.16)",
  },
  teal: {
    label: "Teal",
    glow: "bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.45)]",
    solid: "bg-teal-600",
    soft: "bg-teal-50",
    border: "border-teal-300",
    ring: "stroke-teal-600",
    text: "text-teal-700",
    hex: "#0d9488",
    hexSoft: "rgba(13, 148, 136, 0.16)",
  },
  amber: {
    label: "Moss Gold",
    glow: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.45)]",
    solid: "bg-amber-500",
    soft: "bg-amber-50",
    border: "border-amber-300",
    ring: "stroke-amber-500",
    text: "text-amber-700",
    hex: "#d97706",
    hexSoft: "rgba(217, 119, 6, 0.16)",
  },
};

export const ACCENT_OPTIONS = Object.keys(ACCENT_STYLES) as AccentColor[];

/** Safe accessor supporting legacy stored accent names */
export function getAccentStyle(accent: string | undefined): AccentStyle {
  if (accent && accent in ACCENT_STYLES) {
    return ACCENT_STYLES[accent as AccentColor];
  }
  return ACCENT_STYLES.emerald;
}
