import { useState, useCallback, useRef } from "react";
import { useWindowSize } from "./Hooks/useWindowSize";
import { CONCEPTS } from "./Data/Concepts";
import { SYSTEMS } from "./Data/Systems";
import { ADVANCED } from "./Data/Advanced";
import { ConceptsPage } from "./Pages/ConceptsPage";
import { DesignsPage } from "./Pages/DesignsPage";
import type { Mode } from "./Types/globaltypes";
import { SidebarContents } from "./Components/SidebarContents";
import { AdvancedPage } from "./Pages/AdvancedPage";

export default function SystemDesignUltimate() {
  const vw = useWindowSize();
  const isMobile = vw < 768;
  const SIDEBAR_W = 300;
  const HEADER_H = 54;
  const BOTTOM_NAV_H = 60;

  const [mode, setMode]         = useState<string>("concepts");
  const [drawerOpen, setDrawer] = useState<boolean>(false);
  const [cSec, setCsec]         = useState<string>(CONCEPTS[0].id);
  const [cTop, setCtop]         = useState<string>(CONCEPTS[0].topics[0].id);
  const [cTab, setCtab]         = useState<string>("learn");
  const [dId, setDid]           = useState<string>(SYSTEMS[0].id);
  const [dTab, setDtab]         = useState<string>("overview");
  const [aSec, setAsec]         = useState<string>(ADVANCED[0].id);
  const [aTop, setAtop]         = useState<string>(ADVANCED[0].topics[0].id);
  const [aTab, setAtab]         = useState<string>("learn");
  const [search, setSearch]     = useState<string>("");
  const mainRef = useRef<HTMLElement>(null);

  const CS = CONCEPTS.find(s => s.id === cSec) || CONCEPTS[0];
  const CT = CS.topics.find(t => t.id === cTop) || CS.topics[0];
  const DS = SYSTEMS.find(s => s.id === dId) || SYSTEMS[0];
  const AS = ADVANCED.find(s => s.id === aSec) || ADVANCED[0];
  const AT = AS.topics.find(t => t.id === aTop) || AS.topics[0];

  const filtered = SYSTEMS.filter(s =>
    !search || [s.title, s.subtitle, s.tag].some(x => x.toLowerCase().includes(search.toLowerCase()))
  );

  const scrollTop = useCallback(() => { if (mainRef.current) mainRef.current.scrollTop = 0; }, []);

  const pickConcept = (sid: string, tid: string) => { setCsec(sid); setCtop(tid); setCtab("learn"); setDrawer(false); scrollTop(); };
  const pickDesign  = (id: string)               => { setDid(id); setDtab("overview"); setDrawer(false); scrollTop(); };
  const pickAdv     = (sid: string, tid: string) => { setAsec(sid); setAtop(tid); setAtab("learn"); setDrawer(false); scrollTop(); };
  const switchMode  = (m: string)                => { setMode(m); setDrawer(false); scrollTop(); };

  const MODES: Mode[] = [
    { id: "concepts", icon: "📚", label: "Concepts",  shortLabel: "Concepts",  count: CONCEPTS.reduce((a,s) => a + s.topics.length, 0) },
    { id: "designs",  icon: "🏗️",  label: "Designs",   shortLabel: "Designs",   count: SYSTEMS.length },
    { id: "advanced", icon: "🧠",  label: "Advanced",  shortLabel: "Advanced",  count: ADVANCED.reduce((a,s) => a + s.topics.length, 0) },
  ];

  return (
    <div style={{
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Outfit','Segoe UI',sans-serif",
      background: "#f8fafc",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        button { font-family: inherit; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #c8d0da; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        @media (max-width: 480px) {
          .tab-bar button { padding: 7px 8px !important; font-size: 11px !important; }
        }
      `}</style>

      {/* HEADER */}
      <header style={{
        height: HEADER_H,
        background: "#ffffffff",
        borderBottom: "1px solid #1e293b",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        flexShrink: 0,
        zIndex: 300,
        gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          {isMobile && (
            <button
              onClick={() => setDrawer(v => !v)}
              style={{
                width: 34, height: 34, borderRadius: 9,
                border: "1px solid #334155",
                background: drawerOpen ? "#6366f1" : "#1e293b",
                color: "#f1f5f9", cursor: "pointer", fontSize: 16,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}
            >{drawerOpen ? "✕" : "☰"}</button>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: "linear-gradient(135deg,#6366f1,#ec4899)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
            }}>🏗️</div>
            <div>
              <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 800, color: "#202020ff", letterSpacing: -0.3 }}>
                {isMobile ? "SD Ultimate" : "System Design Ultimate"}
              </div>
              {!isMobile && <div style={{ fontSize: 10, color: "#040506ff" }}>Concepts · Designs · Advanced · Interview Q&amp;A</div>}
            </div>
          </div>
        </div>

        {!isMobile && (
          <div style={{ display: "flex", gap: 3, background: "#1e293b", borderRadius: 12, padding: 4 }}>
            {MODES.map(m => (
              <button key={m.id} onClick={() => switchMode(m.id)} style={{
                padding: "7px 18px", borderRadius: 9, border: "none",
                cursor: "pointer", fontWeight: 700, fontSize: 13,
                transition: "all .15s",
                background: mode === m.id ? "#6366f1" : "transparent",
                color: mode === m.id ? "#fff" : "#64748b",
                fontFamily: "inherit",
              }}>
                {m.icon} {m.label}
                <span style={{ fontSize: 10, opacity: 0.6, marginLeft: 4 }}>({m.count})</span>
              </button>
            ))}
          </div>
        )}

        {!isMobile && (
          <div style={{ fontSize: 11, color: "#475569", whiteSpace: "nowrap" }}>
            by <strong style={{ color: "#818cf8" }}>Avula Sai Raghu Kiran</strong>
          </div>
        )}
      </header>

      {/* BODY */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden", position: "relative" }}>

        {/* Mobile overlay */}
        {isMobile && drawerOpen && (
          <div
            onClick={() => setDrawer(false)}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 199 }}
          />
        )}

        {/* SIDEBAR */}
        <aside style={{
          width: SIDEBAR_W,
          flexShrink: 0,
          position: isMobile ? "fixed" : "relative",
          top: 0,
          left: isMobile ? (drawerOpen ? 0 : -SIDEBAR_W - 10) : 0,
          height: isMobile ? "100%" : "100%",
          zIndex: isMobile ? 200 : 10,
          transition: "left .25s cubic-bezier(.4,0,.2,1)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}>
          <SidebarContents
            mode={mode} setMode={switchMode} MODES={MODES}
            cTop={cTop} pickConcept={pickConcept}
            dId={dId} pickDesign={pickDesign}
            aTop={aTop} pickAdv={pickAdv}
            search={search} setSearch={setSearch}
            filtered={filtered}
          />
        </aside>

        {/* MAIN CONTENT */}
        <main
          ref={mainRef}
          style={{
            flex: 1,
            overflowY: "auto",
            background: "#f8fafc",
            minWidth: 0,
            paddingBottom: isMobile ? BOTTOM_NAV_H + 16 : 0,
          }}
        >
          <div style={{
            maxWidth: 900,
            margin: "0 auto",
            padding: isMobile ? "16px 14px 32px" : "24px 28px 48px",
          }}>
            {mode === "concepts" && (
              <ConceptsPage CS={CS} CT={CT} cTab={cTab} setCtab={setCtab} pickConcept={pickConcept} isMobile={isMobile} />
            )}
            {mode === "designs" && (
              <DesignsPage DS={DS} dTab={dTab} setDtab={setDtab} pickDesign={pickDesign} isMobile={isMobile} />
            )}
            {mode === "advanced" && (
              <AdvancedPage AS={AS} AT={AT} aTab={aTab} setAtab={setAtab} pickAdv={pickAdv} isMobile={isMobile} />
            )}

            {/* Footer */}
            <div style={{
              marginTop: 40, textAlign: "center",
              padding: "18px 16px",
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
            }}>
              <p style={{ fontSize: 13, color: "#374151", margin: "0 0 4px" }}>
                Built with ❤️ by <strong style={{ color: "#6366f1" }}>Avula Sai Raghu Kiran</strong>
              </p>
              <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>
                {CONCEPTS.reduce((a, s) => a + s.topics.length, 0)} Concepts ·{" "}
                {SYSTEMS.length} System Designs ·{" "}
                {ADVANCED.reduce((a, s) => a + s.topics.length, 0)} Advanced Topics
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAV */}
      {isMobile && (
        <nav style={{
          position: "fixed", bottom: 0, left: 0, right: 0,
          height: BOTTOM_NAV_H,
          background: "#ffffffff",
          borderTop: "1px solid #1e293b",
          display: "flex",
          zIndex: 300,
        }}>
          {MODES.map(m => {
            const active = mode === m.id;
            return (
              <button key={m.id} onClick={() => switchMode(m.id)} style={{
                flex: 1, border: "none", background: "none", cursor: "pointer",
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                gap: 3, padding: "8px 4px",
                borderTop: active ? "2px solid #6366f1" : "2px solid transparent",
                fontFamily: "inherit",
              }}>
                <span style={{ fontSize: 19 }}>{m.icon}</span>
                <span style={{ fontSize: 10, fontWeight: active ? 800 : 500, color: active ? "#a5b4fc" : "#475569" }}>{m.label}</span>
              </button>
            );
          })}
          <button onClick={() => setDrawer(v => !v)} style={{
            flex: 1, border: "none", background: "none", cursor: "pointer",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            gap: 3, padding: "8px 4px",
            borderTop: drawerOpen ? "2px solid #6366f1" : "2px solid transparent",
            fontFamily: "inherit",
          }}>
            <span style={{ fontSize: 19, color: !drawerOpen ? "#000000ff" : "#000000ff" }}>{drawerOpen ? "✕" : "☰"}</span>
            <span style={{ fontSize: 10, fontWeight: 500, color: drawerOpen ? "#a5b4fc" : "#475569" }}>Browse</span>
          </button>
        </nav>
      )}
    </div>
  );
}