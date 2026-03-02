import type { FC } from "react";
import type { Mode, SystemDesign } from "../Types/globaltypes";
import { T } from "../Utils/utils";
import { CONCEPTS } from "../Data/Concepts";
import { Badge } from "./Badge";
import { ADVANCED } from "../Data/Advanced";
import { DiffBadge } from "./DiffBadge";

interface SidebarProps {
  mode: string; setMode: (m: string) => void; MODES: Mode[];
  cTop: string; pickConcept: (sId: string, tId: string) => void;
  dId: string; pickDesign: (id: string) => void;
  aTop: string; pickAdv: (sId: string, tId: string) => void;
  search: string; setSearch: (s: string) => void;
  filtered: SystemDesign[];
}

export const SidebarContents: FC<SidebarProps> = ({
  mode, setMode, MODES, cTop, pickConcept, dId, pickDesign, aTop, pickAdv, search, setSearch, filtered
}) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%", background: T.bg, overflow: "hidden" }}>
    {/* Brand */}
    <div style={{ padding: "16px", borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
      {/* <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }} >
        <div style={{
          width: 34, height: 34, borderRadius: 10,
          // background: "linear-gradient(135deg,#6366f1,#ec4899)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
        }}></div>
        <div style={{ fontSize: 16, fontWeight: 800, color: T.text }}></div>
      </div> */}


      <div className="desktop-header">
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 12,
    }}
  >
    <div
      style={{
        width: 34,
        height: 34,
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 16,
      }}
    ></div>

    <div
      style={{
        fontSize: 16,
        fontWeight: 800,
        color: T.text,
      }}
    ></div>
  </div>
</div>
      <div style={{ display: "flex", gap: 3, background: T.subtle, borderRadius: 10, padding: 3 }}>
        {MODES.map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{
            flex: 1, padding: "6px 4px", border: "none", borderRadius: 8,
            cursor: "pointer", fontSize: 11, fontWeight: 700, transition: "all .15s",
            background: mode === m.id ? T.accent : "transparent",
            color: mode === m.id ? "#fff" : T.muted, fontFamily: "inherit",
          }}>{m.icon} {m.shortLabel}</button>
        ))}
      </div> 
    </div>

    {mode === "designs" && (
      <div style={{ padding: "10px 12px 8px", borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: T.muted }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search systems…"
            style={{
              width: "100%", padding: "7px 10px 7px 30px",
              borderRadius: 8, border: `1px solid ${T.border}`,
              background: T.subtle, color: T.text,
              fontSize: 12, outline: "none",
              boxSizing: "border-box", fontFamily: "inherit",
            }}
          />
        </div>
      </div>
    )}

    <div style={{ flex: 1, overflowY: "auto", padding: "8px 8px 24px" }}>
      {mode === "concepts" && CONCEPTS.map(sec => (
        <div key={sec.id} style={{ marginBottom: 6 }}>
          <div style={{ padding: "7px 8px 4px", display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 13 }}>{sec.emoji}</span>
            <span style={{ fontSize: 10, fontWeight: 800, color: sec.color, textTransform: "uppercase", letterSpacing: 0.5 }}>{sec.label}</span>
          </div>
          {sec.topics.map(t => {
            const active = cTop === t.id;
            return (
              <button key={t.id} onClick={() => pickConcept(sec.id, t.id)} style={{
                width: "100%", textAlign: "left", padding: "8px 10px 8px 26px",
                border: "none", borderRadius: 8, marginBottom: 1,
                cursor: "pointer", transition: "all .12s",
                background: active ? sec.color + "20" : "transparent",
                borderLeft: `2px solid ${active ? sec.color : "transparent"}`,
              }}>
                <span style={{ fontSize: 12, fontWeight: active ? 700 : 400, color: active ? sec.color : "#94a3b8", lineHeight: 1.35 }}>{t.title}</span>
              </button>
            );
          })}
        </div>
      ))}

      {mode === "designs" && filtered.map(s => {
        const active = dId === s.id;
        return (
          <button key={s.id} onClick={() => pickDesign(s.id)} style={{
            width: "100%", textAlign: "left", padding: "9px 10px",
            border: "none", borderRadius: 10, marginBottom: 2,
            cursor: "pointer", transition: "all .12s",
            background: active ? s.color + "20" : "transparent",
            borderLeft: `2px solid ${active ? s.color : "transparent"}`,
            display: "flex", alignItems: "center", gap: 9,
          }}>
            <span style={{ fontSize: 17, flexShrink: 0 }}>{s.emoji}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 2 }}>
                <span style={{ fontSize: 9, fontWeight: 700, color: T.muted }}>{s.num}</span>
                <span style={{
                  fontSize: 12, fontWeight: active ? 700 : 500,
                  color: active ? s.color : T.text,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>{s.title}</span>
              </div>
              <Badge color={s.color}>{s.tag}</Badge>
            </div>
          </button>
        );
      })}

      {mode === "advanced" && ADVANCED.map(sec => (
        <div key={sec.id} style={{ marginBottom: 8 }}>
          <div style={{ padding: "8px 8px 4px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 14 }}>{sec.emoji}</span>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: sec.color, textTransform: "uppercase", letterSpacing: 0.5 }}>{sec.label}</div>
              <div style={{ fontSize: 9, color: "#334155", fontWeight: 700 }}>{sec.tag}</div>
            </div>
          </div>
          {sec.topics.map(t => {
            const active = aTop === t.id;
            return (
              <button key={t.id} onClick={() => pickAdv(sec.id, t.id)} style={{
                width: "100%", textAlign: "left", padding: "9px 10px 9px 26px",
                border: "none", borderRadius: 8, marginBottom: 2,
                cursor: "pointer", transition: "all .12s",
                background: active ? sec.color + "20" : "transparent",
                borderLeft: `2px solid ${active ? sec.color : "transparent"}`,
              }}>
                <div style={{ fontSize: 12, fontWeight: active ? 700 : 400, color: active ? sec.color : "#94a3b8" }}>{t.title}</div>
                {t.difficulty && <DiffBadge d={t.difficulty} />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);