import type { FC } from "react";

interface NavRowProps {
  prev?: string; next?: string;
  onPrev: () => void; onNext: () => void;
  color: string; isMobile: boolean;
}
export const NavRow: FC<NavRowProps> = ({ prev, next, onPrev, onNext, color, isMobile }) => (
  <div style={{ display: "flex", gap: 10, marginTop: 32, paddingTop: 22, borderTop: "1px solid #e2e8f0" }}>
    {prev ? (
      <button onClick={onPrev} style={{
        flex: 1, padding: "11px 16px", borderRadius: 12, border: "1px solid #e2e8f0",
        background: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700,
        color: "#374151", fontFamily: "inherit",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      }}>← {isMobile ? "Prev" : prev}</button>
    ) : <div style={{ flex: 1 }} />}
    {next ? (
      <button onClick={onNext} style={{
        flex: 1, padding: "11px 16px", borderRadius: 12, border: "none",
        background: color, cursor: "pointer", fontSize: 12, fontWeight: 700,
        color: "#fff", fontFamily: "inherit",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      }}>{isMobile ? "Next" : next} →</button>
    ) : <div style={{ flex: 1 }} />}
  </div>
);