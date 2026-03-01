import type { ConceptSection, Topic } from "../Types/globaltypes";
import { CONCEPTS } from "../Data/Concepts";
import { Badge } from "../Components/Badge";
import { TabBar } from "../Components/TabBar";
import { Card } from "../Components/Card";
import { NavRow } from "../Components/NavRow";
import type { FC } from "react";
import { ConceptGrid } from "../Components/ConceptGrid";  

interface ConceptsPageProps {
  CS: ConceptSection; CT: Topic; cTab: string;
  setCtab: (t: string) => void;
  pickConcept: (sId: string, tId: string) => void;
  isMobile: boolean;
}
export const ConceptsPage: FC<ConceptsPageProps> = ({ CS, CT, cTab, setCtab, pickConcept, isMobile }) => {
  const allT = CONCEPTS.flatMap(s => s.topics.map(t => ({ ...t, sId: s.id })));
  const idx = allT.findIndex(t => t.id === CT.id);
  const prev = allT[idx - 1];
  const next = allT[idx + 1];

  return (
    <>
      <div style={{
        borderRadius: 20, padding: isMobile ? "20px 18px" : "26px 30px", marginBottom: 20,
        background: `linear-gradient(135deg, ${CS.bg} 0%, #fff 100%)`,
        border: `1px solid ${CS.border}`,
      }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 14 }}>
          <span style={{ fontSize: isMobile ? 36 : 44, lineHeight: 1, flexShrink: 0 }}>{CS.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ marginBottom: 8 }}><Badge color={CS.color}>{CS.label}</Badge></div>
            <h1 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 900, color: "#0f172a", margin: "0 0 6px", letterSpacing: -0.5, lineHeight: 1.2 }}>{CT.title}</h1>
            <p style={{ margin: 0, fontSize: 13, color: "#64748b", fontWeight: 500 }}>{CT.subtitle}</p>
          </div>
        </div>
        <div style={{
          padding: "10px 14px", borderRadius: 10,
          background: CS.color + "10", border: `1px solid ${CS.color}25`,
          display: "flex", gap: 8, alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>🌍</span>
          <span style={{ fontSize: 12, color: "#374151", lineHeight: 1.55 }}>
            <strong style={{ color: CS.color }}>Real World: </strong>{CT.realWorld}
          </span>
        </div>
      </div>

      <TabBar
        tabs={[{ id: "learn", label: "📖 Learn" }, { id: "concepts", label: "🧩 Key Concepts" }, { id: "casestudy", label: "🏆 Case Study" }]}
        active={cTab} onChange={setCtab} color={CS.color}
      />

      {cTab === "learn" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card>
            <div style={{ padding: isMobile ? 18 : 22 }}>
              <p style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>📘 Explanation</p>
              <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.85 }}>{CT.explanation}</p>
            </div>
          </Card>
          <div style={{ background: "#fffbeb", borderRadius: 16, padding: isMobile ? 18 : 22, border: "1px solid #fde68a" }}>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#92400e", margin: "0 0 10px" }}>💡 Real-Life Analogy</p>
            <p style={{ margin: 0, fontSize: 13, color: "#78350f", lineHeight: 1.85 }}>{CT.analogy}</p>
          </div>
        </div>
      )}

      {cTab === "concepts" && <ConceptGrid concepts={CT.concepts} color={CS.color} isMobile={isMobile} />}

      {cTab === "casestudy" && CT.caseStudy && (
        <Card>
          <div style={{
            background: CS.bg, padding: "18px 22px", borderBottom: `1px solid ${CS.border}`,
            display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
          }}>
            <span style={{ fontSize: 34 }}>{CT.caseStudy.logo}</span>
            <div>
              <Badge color={CS.color}>Case Study</Badge>
              <h2 style={{ fontSize: isMobile ? 18 : 22, fontWeight: 900, color: "#0f172a", margin: "6px 0 0" }}>{CT.caseStudy.company}</h2>
            </div>
          </div>
          <div style={{ padding: isMobile ? 16 : 22 }}>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 18 }}>
              <div style={{ background: "#fef2f2", borderRadius: 12, padding: 14, border: "1px solid #fecaca" }}>
                <p style={{ fontSize: 11, fontWeight: 800, color: "#b91c1c", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5 }}>⚠️ Challenge</p>
                <p style={{ margin: 0, fontSize: 12, color: "#7f1d1d", lineHeight: 1.6 }}>{CT.caseStudy.challenge}</p>
              </div>
              <div style={{ background: "#f0fdf4", borderRadius: 12, padding: 14, border: "1px solid #bbf7d0" }}>
                <p style={{ fontSize: 11, fontWeight: 800, color: "#15803d", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5 }}>🏆 Outcome</p>
                <p style={{ margin: 0, fontSize: 12, color: "#14532d", lineHeight: 1.6 }}>{CT.caseStudy.outcome}</p>
              </div>
            </div>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#374151", margin: "0 0 12px" }}>🔩 How They Did It</p>
            {CT.caseStudy.approach.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                <div style={{
                  width: 22, height: 22, borderRadius: 7,
                  background: CS.color, color: "#fff",
                  fontSize: 10, fontWeight: 800,
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1,
                }}>{i + 1}</div>
                <p style={{ margin: 0, fontSize: 12, color: "#374151", lineHeight: 1.6 }}>{step}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <NavRow
        prev={prev?.title} next={next?.title} color={CS.color} isMobile={isMobile}
        onPrev={() => prev && pickConcept(prev.sId, prev.id)}
        onNext={() => next && pickConcept(next.sId, next.id)}
      />
    </>
  );
};