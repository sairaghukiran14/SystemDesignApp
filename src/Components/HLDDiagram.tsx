import type { FC } from "react";
import type { SystemComponent } from "../Types/globaltypes";
import { typeStyles } from "../Utils/utils";

interface HLDDiagramProps { components: SystemComponent[]; }
export const HLDDiagram: FC<HLDDiagramProps> = ({ components }) => (
  <div style={{ background: "#f8fafc", borderRadius: 12, padding: 16, border: "1px solid #e2e8f0" }}>
    <p style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: 1, marginBottom: 10, margin: "0 0 10px" }}>HIGH LEVEL DESIGN DIAGRAM</p>
    <svg viewBox="0 0 420 240" style={{ width: "100%", height: 200 }}>
      <defs>
        <marker id="hld-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6z" fill="#cbd5e1" />
        </marker>
      </defs>
      {components.slice(0, -1).map((c, i) => {
        const next = components[i + 1];
        if (!next) return null;
        return <line key={i} x1={c.x + 40} y1={c.y + 15} x2={next.x + 2} y2={next.y + 15} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4,2" markerEnd="url(#hld-arr)" />;
      })}
      {components.map((comp, i) => {
        const s = typeStyles[comp.type] || typeStyles.server;
        const lines = comp.name.split("\n");
        return (
          <g key={i}>
            <rect x={comp.x} y={comp.y} width={78} height={lines.length > 1 ? 32 : 26} rx={6} fill={s.fill} stroke={s.stroke} strokeWidth={1.5} />
            {lines.map((line, li) => (
              <text key={li} x={comp.x + 39} y={comp.y + (lines.length > 1 ? 13 + li * 11 : 17)} textAnchor="middle" fontSize="8" fill={s.text} fontWeight="600">{line}</text>
            ))}
          </g>
        );
      })}
    </svg>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
      {Object.entries(typeStyles).map(([type, s]) => (
        <div key={type} style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: s.fill, border: `1px solid ${s.stroke}` }} />
          <span style={{ fontSize: 9, color: "#94a3b8", textTransform: "capitalize" }}>{type}</span>
        </div>
      ))}
    </div>
  </div>
);