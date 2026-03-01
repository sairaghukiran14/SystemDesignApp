import type { FC } from "react";
import type { DeepDiveItem } from "../Types/globaltypes";
import { Card } from "./Card";

interface DeepDiveListProps { items: DeepDiveItem[]; color: string; isMobile: boolean; }
export  const DeepDiveList: FC<DeepDiveListProps> = ({ items, color, isMobile }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    {(items || []).map((d, i) => (
      <Card key={i}>
        <div style={{
          padding: "12px 18px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9",
          display: "flex", gap: 10, alignItems: "center",
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8, background: color, color: "#fff",
            fontSize: 12, fontWeight: 800,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>{i + 1}</div>
          <h4 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{d.title}</h4>
        </div>
        <div style={{ padding: isMobile ? "14px 16px" : "16px 20px" }}>
          <p style={{ margin: 0, fontSize: 12, color: "#374151", lineHeight: 1.9, whiteSpace: "pre-line" }}>{d.detail}</p>
        </div>
      </Card>
    ))}
  </div>
);