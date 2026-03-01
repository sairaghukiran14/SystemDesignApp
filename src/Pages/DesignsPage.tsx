import type { SystemDesign } from "../Types/globaltypes";
import type { FC } from "react";
import { TabBar } from "../Components/TabBar";
import { Card } from "../Components/Card";
import { NavRow } from "../Components/NavRow";
import { Badge } from "../Components/Badge";
import { SYSTEMS } from "../Data/Systems";
import { HLDDiagram } from "../Components/HLDDiagram";
import { typeStyles } from "../Utils/utils";
import { QAList } from "../Components/QAList";
import { DeepDiveList } from "../Components/DeepDiveList";

interface DesignsPageProps {
  DS: SystemDesign; dTab: string;
  setDtab: (t: string) => void;
  pickDesign: (id: string) => void;
  isMobile: boolean;
}
export const DesignsPage: FC<DesignsPageProps> = ({ DS, dTab, setDtab, pickDesign, isMobile }) => {
  const idx = SYSTEMS.findIndex(s => s.id === DS.id);
  const prev = SYSTEMS[idx - 1];
  const next = SYSTEMS[idx + 1];

  return (
    <>
      <div style={{
        borderRadius: 20, padding: isMobile ? "20px 18px" : "26px 30px", marginBottom: 20,
        background: "#fff", border: `1px solid ${DS.border || DS.color + "30"}`,
        boxShadow: `0 2px 20px ${DS.color}10`,
      }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          <span style={{ fontSize: isMobile ? 38 : 48, lineHeight: 1, flexShrink: 0 }}>{DS.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
              <Badge color={DS.color}>{DS.tag}</Badge>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", background: "#f1f5f9", padding: "2px 8px", borderRadius: 20 }}>#{DS.num}</span>
            </div>
            <h1 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 900, color: "#0f172a", margin: "0 0 6px", letterSpacing: -0.5, lineHeight: 1.2 }}>{DS.title}</h1>
            <p style={{ margin: 0, fontSize: 13, color: "#64748b", fontWeight: 500 }}>{DS.subtitle}</p>
          </div>
        </div>
        {DS.scale && (
          <div style={{
            marginTop: 14, padding: "10px 14px", borderRadius: 10,
            background: DS.color + "0d", border: `1px solid ${DS.color}25`,
            display: "flex", gap: 8, alignItems: "flex-start",
          }}>
            <span style={{ fontSize: 14, flexShrink: 0 }}>📊</span>
            <span style={{ fontSize: 12, color: "#374151", lineHeight: 1.55 }}>
              <strong style={{ color: DS.color }}>Scale: </strong>{DS.scale}
            </span>
          </div>
        )}
      </div>

      <TabBar
        tabs={[
          { id: "overview", label: "📋 Requirements" },
          { id: "estimation", label: "🔢 Estimation" },
          { id: "hld", label: "🗺️ HLD" },
          { id: "deepdive", label: "🔬 Deep Dive" },
          { id: "interview", label: "🎯 Q&A" },
        ]}
        active={dTab} onChange={setDtab} color={DS.color}
      />

      {dTab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
          {[
            { title: "✅ Functional Requirements", items: DS.requirements.functional, ac: "#16a34a", bc: "#dcfce7", bd: "#bbf7d0" },
            { title: "📏 Non-Functional Requirements", items: DS.requirements.nonFunctional, ac: "#d97706", bc: "#fef3c7", bd: "#fde68a" },
          ].map(({ title, items, ac, bc, bd }) => (
            <Card key={title}>
              <div style={{ padding: 18 }}>
                <p style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", margin: "0 0 14px" }}>{title}</p>
                {items.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 9, marginBottom: 10, alignItems: "flex-start" }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: 6,
                      background: bc, border: `1px solid ${bd}`,
                      color: ac, fontSize: 9, fontWeight: 800,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0, marginTop: 1,
                    }}>{i + 1}</div>
                    <p style={{ margin: 0, fontSize: 12, color: "#374151", lineHeight: 1.6 }}>{r}</p>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {dTab === "estimation" && (
        <Card>
          <div style={{ padding: isMobile ? 18 : 24 }}>
            <p style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>📐 Back-of-Envelope Calculations</p>
            <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 18px" }}>Cover QPS, Storage, and Bandwidth in the first 5 minutes</p>
            <div style={{ background: "#0f172a", borderRadius: 12, padding: isMobile ? "14px 16px" : "18px 22px" }}>
              {DS.estimation.map((e, i) => (
                <div key={i} style={{ display: "flex", gap: 12, marginBottom: i < DS.estimation.length - 1 ? 12 : 0 }}>
                  <span style={{ color: "#4ade80", fontFamily: "monospace", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>→</span>
                  <p style={{ margin: 0, fontSize: 12, color: "#cbd5e1", fontFamily: "monospace", lineHeight: 1.75, wordBreak: "break-word" }}>{e}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, background: "#fffbeb", borderRadius: 10, padding: 14, border: "1px solid #fde68a", display: "flex", gap: 8 }}>
              <span style={{ flexShrink: 0 }}>💡</span>
              <p style={{ margin: 0, fontSize: 12, color: "#92400e", fontWeight: 600, lineHeight: 1.55 }}>
                State assumptions clearly. Round numbers. Show your reasoning — the method matters more than the exact answer.
              </p>
            </div>
          </div>
        </Card>
      )}

      {dTab === "hld" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <HLDDiagram components={DS.components} />
          <Card>
            <div style={{ padding: isMobile ? 14 : 18 }}>
              <p style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", margin: "0 0 12px" }}>🔑 Key Components</p>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3,1fr)", gap: 8 }}>
                {DS.components.map((comp, i) => {
                  const s = typeStyles[comp.type] || typeStyles.server;
                  return (
                    <div key={i} style={{ padding: "8px 12px", borderRadius: 10, background: s.fill, border: `1px solid ${s.stroke}25` }}>
                      <p style={{ fontSize: 11, fontWeight: 800, color: s.text, margin: "0 0 2px" }}>{comp.name.replace("\n", " ")}</p>
                      <p style={{ fontSize: 10, color: "#94a3b8", margin: 0, textTransform: "capitalize" }}>{comp.type}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      )}

      {dTab === "deepdive" && <DeepDiveList items={DS.deepDive} color={DS.color} isMobile={isMobile} />}

      {dTab === "interview" && (
        <>
          <div style={{
            background: DS.bg || DS.color + "10",
            border: `1px solid ${DS.border || DS.color + "30"}`,
            borderRadius: 14, padding: "14px 18px", marginBottom: 16,
            display: "flex", gap: 10,
          }}>
            <span style={{ fontSize: 22, flexShrink: 0 }}>🎯</span>
            <div>
              <p style={{ margin: "0 0 3px", fontSize: 13, fontWeight: 800, color: "#0f172a" }}>Interview Q&A — {DS.title}</p>
              <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>Exact patterns asked at Google, Amazon, Meta &amp; Flipkart.</p>
            </div>
          </div>
          <QAList items={DS.interview} />
        </>
      )}

      <NavRow
        prev={prev ? `${prev.emoji} ${prev.title}` : undefined}
        next={next ? `${next.emoji} ${next.title}` : undefined}
        color={DS.color} isMobile={isMobile}
        onPrev={() => prev && pickDesign(prev.id)}
        onNext={() => next && pickDesign(next.id)}
      />
    </>
  );
};