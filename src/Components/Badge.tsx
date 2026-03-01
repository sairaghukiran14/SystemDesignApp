import type { FC } from "react";
import type { BadgeProps } from "../Types/globaltypes";

export const Badge: FC<BadgeProps> = ({ children, color, size = "sm" }) => (
  <span style={{
    display: "inline-block",
    fontSize: size === "sm" ? 10 : 11,
    fontWeight: 700,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color,
    background: color + "18",
    border: `1px solid ${color}30`,
    padding: size === "sm" ? "2px 8px" : "3px 10px",
    borderRadius: 20,
  }}>{children}</span>
);