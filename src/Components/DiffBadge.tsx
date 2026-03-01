import type { FC } from "react";

interface DiffBadgeProps { d?: string; }
export const DiffBadge: FC<DiffBadgeProps> = ({ d }) => {
  if (!d) return null;
  const map: Record<string, { icon: string; c: string; bg: string }> = {
    Expert: { icon: "🔥", c: "#f59e0b", bg: "#fffbeb" },
    Hard:   { icon: "⚡", c: "#ef4444", bg: "#fef2f2" },
    Medium: { icon: "📘", c: "#22c55e", bg: "#f0fdf4" },
  };
  const style = map[d] || { icon: "", c: "#64748b", bg: "#f8fafc" };
  return (
    <span style={{ fontSize: 10, fontWeight: 700, color: style.c, background: style.bg, padding: "2px 9px", borderRadius: 20 }}>
      {style.icon} {d}
    </span>
  );
};