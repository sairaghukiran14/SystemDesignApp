import type { AdvancedSection } from "../Types/globaltypes";
import type { AdvancedTopic } from "../Types/globaltypes";
import { Badge } from "../Components/Badge";
import { DiffBadge } from "../Components/DiffBadge";
import { TabBar } from "../Components/TabBar";
import { Card } from "../Components/Card";
import { NavRow } from "../Components/NavRow";
import { QAList } from "../Components/QAList";
import { DeepDiveList } from "../Components/DeepDiveList";
import { ADVANCED } from "../Data/Advanced";
import type { FC } from "react";
import { ConceptGrid } from "../Components/ConceptGrid";

interface AdvancedPageProps {
  AS: AdvancedSection; AT: AdvancedTopic; aTab: string;
  setAtab: (t: string) => void;
  pickAdv: (sId: string, tId: string) => void;
  isMobile: boolean;
}
export const AdvancedPage: FC<AdvancedPageProps> = ({ AS, AT, aTab, setAtab, pickAdv, isMobile }) => {
  const allA = ADVANCED.flatMap(s => s.topics.map(t => ({ ...t, sId: s.id })));
  const idx = allA.findIndex(t => t.id === AT.id);
  const prev = allA[idx - 1];
  const next = allA[idx + 1];

  return (
    <>
      <div style={{
        borderRadius: 20, padding: isMobile ? "20px 18px" : "26px 30px", marginBottom: 20,
        background: "linear-gradient(135deg,#0f172a 0%,#1a2540 100%)",
        border: "1px solid #334155",
      }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 14 }}>
          <span style={{ fontSize: isMobile ? 36 : 44, lineHeight: 1, flexShrink: 0 }}>{AS.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
              <Badge color={AS.color}>{AS.label}</Badge>
              {AT.difficulty && <DiffBadge d={AT.difficulty} />}
            </div>
            <h1 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 900, color: "#f1f5f9", margin: "0 0 6px", letterSpacing: -0.5, lineHeight: 1.2 }}>{AT.title}</h1>
            <p style={{ margin: 0, fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>{AT.subtitle}</p>
          </div>
        </div>
        <div style={{
          padding: "10px 14px", borderRadius: 10,
          background: "#1e293b", border: "1px solid #334155",
          display: "flex", gap: 8, alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>🌍</span>
          <span style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.55 }}>
            <strong style={{ color: AS.color }}>Real World: </strong>{AT.realWorld}
          </span>
        </div>
      </div>

      <TabBar
        tabs={[
          { id: "learn", label: "📖 Learn" },
          { id: "concepts", label: "🧩 Concepts" },
          { id: "deepdive", label: "🔬 Deep Dive" },
          { id: "interview", label: "🎯 Q&A" },
        ]}
        active={aTab} onChange={setAtab} color={AS.color}
      />

      {aTab === "learn" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card>
            <div style={{ padding: isMobile ? 18 : 22 }}>
              <p style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>📘 In-Depth Explanation</p>
              <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.9 }}>{AT.explanation}</p>
            </div>
          </Card>
          <div style={{ background: "#fffbeb", borderRadius: 16, padding: isMobile ? 18 : 22, border: "1px solid #fde68a" }}>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#92400e", margin: "0 0 10px" }}>💡 Analogy</p>
            <p style={{ margin: 0, fontSize: 13, color: "#78350f", lineHeight: 1.9 }}>{AT.analogy}</p>
          </div>
        </div>
      )}

      {aTab === "concepts" && <ConceptGrid concepts={AT.concepts} color={AS.color} isMobile={isMobile} />}
      {aTab === "deepdive" && <DeepDiveList items={AT.deepDive} color={AS.color} isMobile={isMobile} />}

      {aTab === "interview" && (
        <>
          <div style={{
            background: "#0f172a", border: "1px solid #1e293b",
            borderRadius: 14, padding: "14px 18px", marginBottom: 16, display: "flex", gap: 10,
          }}>
            <span style={{ fontSize: 22, flexShrink: 0 }}>🎯</span>
            <div>
              <p style={{ margin: "0 0 3px", fontSize: 13, fontWeight: 800, color: "#f1f5f9" }}>Staff / Principal Engineer Q&amp;A</p>
              <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>These answers separate Senior from Staff / Principal at FAANG.</p>
            </div>
          </div>
          <QAList items={AT.interview} />
        </>
      )}

      <NavRow
        prev={prev?.title} next={next?.title}
        color={AS.color} isMobile={isMobile}
        onPrev={() => prev && pickAdv(prev.sId, prev.id)}
        onNext={() => next && pickAdv(next.sId, next.id)}
      />
    </>
  );
};