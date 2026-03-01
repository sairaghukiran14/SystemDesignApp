import type { FC } from "react";
import type { InterviewItem } from "../Types/globaltypes";
import { Card } from "./Card";

interface QAListProps { items: InterviewItem[]; }
export const QAList: FC<QAListProps> = ({ items }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {(items || []).map((qa, i) => (
      <Card key={i}>
        <div style={{
          padding: "13px 18px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9",
          display: "flex", gap: 10, alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>❓</span>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#0f172a", lineHeight: 1.55 }}>{qa.q}</p>
        </div>
        <div style={{ padding: "14px 18px", display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>✅</span>
          <p style={{ margin: 0, fontSize: 12, color: "#374151", lineHeight: 1.85 }}>{qa.a}</p>
        </div>
      </Card>
    ))}
  </div>
);