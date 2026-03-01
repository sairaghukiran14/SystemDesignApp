import type { TypeStyle } from "../Types/globaltypes";

export const T = {
  bg:       "#f4f6fb",
  surface:  "#ffffff",
  border:   "#dbe3f0",
  text:     "#0f172a",
  muted:    "#475569",
  subtle:   "#eef2f7",
  accent:   "#4f46e5",
  white:    "#ffffff",
  card:     "#ffffff",
} as const;

export const typeStyles: Record<string, TypeStyle> = {
  client: { fill: "#eff6ff", stroke: "#3b82f6", text: "#1d4ed8" },
  lb:     { fill: "#fef3c7", stroke: "#f59e0b", text: "#92400e" },
  server: { fill: "#f0fdf4", stroke: "#22c55e", text: "#14532d" },
  db:     { fill: "#faf5ff", stroke: "#a855f7", text: "#6b21a8" },
  cache:  { fill: "#fefce8", stroke: "#eab308", text: "#713f12" },
  cdn:    { fill: "#ecfeff", stroke: "#06b6d4", text: "#0e7490" },
  queue:  { fill: "#fff1f2", stroke: "#f43f5e", text: "#9f1239" },
};