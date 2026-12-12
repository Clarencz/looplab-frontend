/**
 * Shared colours for lessons. A lesson maps its own meanings ("rise", "run",
 * "slope") onto these, and the same colour is used in the text, the formula
 * and the picture, so the eye can link them.
 */
export const COLORS = {
  sky: "#0284c7",
  amber: "#c2410c",
  lime: "#4d7c0f",
  rose: "#be123c",
  violet: "#6d28d9",
  teal: "#0f766e",
  ink: "#191b17",
} as const;

export type ColorKey = keyof typeof COLORS;

export const INK = "#191b17";
export const MUTED = "#8b8e83";
export const GRID = "#e6e2d6";
export const PAPER = "#fbfaf5";
