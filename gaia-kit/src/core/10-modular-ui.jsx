/* ─── Modular onboarding UI ─── */

/* The use-case plan shown after the intro ("big picture of the modules to come, in order"). */
function PlanCard({ title, modules, isDone, active }) {
  return (
    <div style={{
      marginBottom: 16, border: "1px solid rgba(0,0,0,0.08)", borderRadius: 8, background: "#FFFFFF",
      boxShadow: "0px 2px 20px 0px rgba(0,0,0,0.04)", overflow: "hidden", animation: "fadeInUp .5s cubic-bezier(.16,1,.3,1) both",
    }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid " + BORDER, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#1E242E", flex: 1 }}>{title}</span>
        <span style={{ fontSize: 12, color: "#5C6370" }}>{modules.length} steps</span>
      </div>
      {modules.map((mod, i) => {
        const done = isDone && isDone(mod.id);
        const isActive = active === mod.id;
        return (
          <div key={mod.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderTop: i === 0 ? "none" : "1px solid #F2F3F5" }}>
            {done ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0 }}><circle cx="9" cy="9" r="7" stroke="#147656" strokeWidth="1.3" /><path d="M5.8 9.2l2 2 4.4-4.4" stroke="#147656" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <span style={{
                width: 18, height: 18, borderRadius: "50%", flexShrink: 0, fontSize: 11, fontWeight: 600,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                color: isActive ? "#fff" : "#5C6370", background: isActive ? ACCENT : "#F2F3F5",
              }}>{i + 1}</span>
            )}
            <span style={{ fontSize: 13, color: done ? TEXT_MUTED : "#1E242E", fontWeight: isActive ? 500 : 400, flex: 1 }}>{mod.name}</span>
            {mod.ui === "sidebar" && <span style={{ fontSize: 12, color: "#8992A0" }}>In product</span>}
          </div>
        );
      })}
    </div>
  );
}

/* Sidebar mode: placeholder for the real product UI Gaia is guiding the merchant through. */
function SurfacePlaceholder({ surface }) {
  const s = surface || {};
  return (
    <div style={{ position: "absolute", inset: 24, display: "flex", flexDirection: "column", gap: 16, animation: "fadeIn .4s ease both" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 20, fontWeight: 600, color: "#1E242E" }}>{s.title || "Product"}</span>
        <AxTag>Placeholder</AxTag>
      </div>
      <div style={{
        flex: 1, borderRadius: 12, border: "1.5px dashed #D5D8DE", background: "#FAFAFB",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 32, textAlign: "center",
      }}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none"><rect x="5" y="8" width="30" height="24" rx="3" stroke="#B4B9C2" strokeWidth="1.5" /><path d="M5 14h30M12 20h10M12 25h16" stroke="#B4B9C2" strokeWidth="1.5" strokeLinecap="round" /></svg>
        <div style={{ fontSize: 14, color: "#5C6370", maxWidth: 420, lineHeight: 1.5 }}>{s.note || "The real product screen appears here while Gaia guides the merchant from the sidebar."}</div>
        {s.highlight && (
          <div key={s.highlight} style={{
            marginTop: 8, padding: "8px 14px", borderRadius: 8, border: "1.5px solid " + ACCENT, background: ACCENT_LIGHT,
            color: ACCENT, fontSize: 13, fontWeight: 500, animation: "fadeInUp .35s ease-out both",
          }}>Highlighted: {s.highlight}</div>
        )}
      </div>
    </div>
  );
}

/* Sidebar mode, loading: skeleton of the product (left nav + list) with a label, shown while surface.loading is set,
 * e.g. the transition into the inbox before the tour ({ type: "surface", surface: { loading: "Getting your inbox ready…" } }). */
function SurfaceLoading({ label }) {
  const bar = (w, h, extra) => (
    <div style={{
      width: w, height: h || 12, borderRadius: 6, flexShrink: 0,
      background: "linear-gradient(90deg, #EEEFF1 0%, #F7F7F8 50%, #EEEFF1 100%)", backgroundSize: "200% 100%",
      animation: "shimmerSlide 1.6s linear infinite", ...extra,
    }} />
  );
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", animation: "fadeIn .3s ease both" }}>
      <div style={{ width: 232, flexShrink: 0, borderRight: "1px solid #EBECEF", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {bar(96, 16)}
        {[140, 120, 150, 110, 130].map((w, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>{bar(16, 16)}{bar(w)}</div>)}
      </div>
      <div style={{ flex: 1, minWidth: 0, position: "relative", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 18 }}>
        {bar(180, 20)}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 0", borderTop: i ? "1px solid #F2F3F5" : "none" }}>
            {bar(28, 28, { borderRadius: "50%" })}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>{bar(["40%", "55%", "35%", "50%", "45%", "30%"][i])}{bar(["70%", "60%", "75%", "65%", "55%", "68%"][i], 10)}</div>
            {bar(48, 10)}
          </div>
        ))}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 999, background: "#fff", border: "1px solid #EBECEF", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <span style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid " + ACCENT_LIGHT, borderTopColor: ACCENT, animation: "spin .8s linear infinite" }} />
            <span style={{ fontSize: 14, fontWeight: 500, color: "#1E242E" }}>{label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Sidebar mode: the product's left nav (Inbox views), with the onboarding checklist nested at the bottom
 * instead of floating over the content. `views` = channel views created during onboarding (answers.views).
 * A surface highlight of "Views", "Assigned to me" or "Channel views" outlines the matching part. */
function ProductSideNav({ views = [], highlight, checklist, onAskGaia, gaiaOpen }) {
  const ring = (on) => (on ? { boxShadow: "0 0 0 1.5px " + ACCENT, background: ACCENT_LIGHT } : null);
  const hlViews = highlight === "Views";
  const row = (label, count, on, icon) => (
    <div key={label} style={{
      display: "flex", alignItems: "center", gap: 8, height: 32, padding: "0 8px", borderRadius: 6,
      fontSize: 14, color: "#1E242E", transition: "background .2s, box-shadow .2s", ...(ring(on) || {}),
    }}>
      {icon}
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ fontSize: 12, color: "#5C6370", minWidth: 18, height: 18, borderRadius: 4, border: "1px solid #D5D8DE", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{count}</span>
    </div>
  );
  const section = (title, on, children) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: 4, borderRadius: 8, transition: "box-shadow .2s", ...(on ? { boxShadow: "0 0 0 1.5px " + ACCENT } : {}) }}>
      <div style={{ fontSize: 13, fontWeight: 500, color: "#5C6370", padding: "8px 8px 4px" }}>{title}</div>
      {children}
    </div>
  );
  const icon = (d) => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#5C6370" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>;
  return (
    <div style={{
      width: LAYOUT.productNavWidth, flexShrink: 0, height: "100%", background: "#F4F2EF", borderRight: "1px solid #EBECEF",
      display: "flex", flexDirection: "column", fontFamily: "'Inter', sans-serif", animation: "fadeIn .4s ease both",
    }}>
      <div style={{ padding: "16px 16px 8px", fontSize: 18, fontWeight: 600, color: "#1E242E" }}>Inbox</div>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", padding: "0 8px", display: "flex", flexDirection: "column", gap: 8 }}>
        {section("Default views", hlViews, [
          row("Assigned to me", 0, highlight === "Assigned to me", icon("M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM1.5 13.5c0-2.2 2-4 4.5-4s4.5 1.8 4.5 4M11 7l1.5 1.5L15 6")),
          row("Unassigned", 0, false, icon("M2 4.5h12v8H2zM2 4.5l1.5-2h9l1.5 2")),
          row("All", 0, false, icon("M2 9.5l2-6h8l2 6v3H2zM2 9.5h3.5l1 1.5h3l1-1.5H14")),
        ])}
        {views.length > 0 && section("Shared views", hlViews || highlight === "Channel views",
          views.map((v) => row(v, 0, false, icon("M3 4h10M3 8h10M3 12h6"))))}
      </div>
      {checklist && <div style={{ padding: 12 }}>{checklist}</div>}
      {/* Onboarding done: Gaia lives here ("Ask Gaia ⌘G", like the product's nav footer). */}
      {onAskGaia && (
        <div style={{ borderTop: "1px solid #E4E1DC", padding: "14px 12px", display: "flex", justifyContent: "center", animation: "fadeInUp .35s ease both" }}>
          <button type="button" onClick={onAskGaia} aria-label="Ask Gaia" style={{
            display: "inline-flex", alignItems: "center", gap: 10, height: 40, padding: "0 10px 0 12px", borderRadius: 999, cursor: "pointer",
            background: "#fff", border: "1px solid " + (gaiaOpen ? ACCENT : "#E4E1DC"), boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, color: "#1E242E",
          }}>
            <span style={{ width: 18, height: 18, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFD3C2 0%, #F28C6B 55%, #E0603F 100%)", flexShrink: 0 }} />
            Ask Gaia
            <span style={{ display: "inline-flex", gap: 3 }}>
              {["⌘", "G"].map((k) => <span key={k} style={{ minWidth: 20, height: 20, borderRadius: 5, border: "1px solid #D5D8DE", fontSize: 11, fontWeight: 500, color: "#5C6370", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0 4px", boxSizing: "border-box" }}>{k}</span>)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
