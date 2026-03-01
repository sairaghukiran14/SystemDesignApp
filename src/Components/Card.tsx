import type { CSSProperties, FC, ReactNode } from "react";
import { T } from "../Utils/utils";

interface CardProps { children: ReactNode; style?: CSSProperties; }
export const Card: FC<CardProps> = ({ children, style = {} }) => (
  <div style={{ background: T.white, border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden", ...style }}>{children}</div>
);
