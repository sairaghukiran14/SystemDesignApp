import type { FC } from "react";
import type { AdvancedConcept, ConceptItem } from "../Types/globaltypes";

interface ConceptGridProps { concepts: ConceptItem[] | AdvancedConcept[]; color: string; isMobile: boolean; }
export const ConceptGrid: FC<ConceptGridProps> = ({ concepts, color, isMobile }) => (
  <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12 }}>
    {concepts.map((c, i) => (
      <div key={i} style={{
        borderRadius: 14, padding: "16px 18px", background: "#fff",
        border: "1px solid #e2e8f0", borderTop: `3px solid ${color}`,
        display: "flex", gap: 12, alignItems: "flex-start",
      }}>
        <span style={{ fontSize: 22, flexShrink: 0, lineHeight: 1 }}>{c.icon}</span>
        <div>
          <p style={{ margin: "0 0 5px", fontWeight: 800, fontSize: 13, color: "#0f172a" }}>{c.name}</p>
          <p style={{ margin: 0, fontSize: 12, color: "#64748b", lineHeight: 1.65 }}>{c.desc}</p>
        </div>
      </div>
    ))}
  </div>
);