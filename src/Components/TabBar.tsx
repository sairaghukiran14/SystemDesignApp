import type { FC } from "react";
import { T } from "../Utils/utils";

interface TabBarProps { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void; color: string; }
export const TabBar: FC<TabBarProps> = ({ tabs, active, onChange, color }) => (
  <div style={{
    display: "flex", gap: 3, padding: 4,
    background: T.subtle, borderRadius: 14, marginBottom: 22,
    overflowX: "auto", scrollbarWidth: "none", flexShrink: 0,
  }}>
    {tabs.map(t => (
      <button key={t.id} onClick={() => onChange(t.id)} style={{
        flex: "1 0 auto", padding: "8px 14px", border: "none", borderRadius: 10,
        fontSize: 12, fontWeight: active === t.id ? 700 : 500,
        background: active === t.id ? color : "transparent",
        color: active === t.id ? "#fff" : T.muted,
        cursor: "pointer", transition: "all .15s", whiteSpace: "nowrap", fontFamily: "inherit",
      }}>{t.label}</button>
    ))}
  </div>
);