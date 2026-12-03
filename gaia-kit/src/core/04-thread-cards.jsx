/* link: { label, url } → opens in a new tab, after the label (e.g. "View on urbanstems.com ↗"). */
function ConfirmationRow({ label, link, compact }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "flex-start",
      marginBottom: compact ? 4 : 16,
      animation: "fadeInUp .35s ease-out",
    }}>
      <div style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: compact ? "4px 0" : "8px 0",
      }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
          <circle cx="8" cy="8" r="7" fill={SURFACE} />
          <path d="M5 8.5l2 2 4-4" stroke={TEXT_MUTED} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span style={{ fontSize: 13, color: TEXT_MUTED, whiteSpace: "nowrap" }}>
          {label}
        </span>
        {link && link.url && (
          <a href={link.url} target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 13, color: ACCENT, textDecoration: "none", whiteSpace: "nowrap" }}>
            {link.label || "Open"} ↗
          </a>
        )}
      </div>
    </div>
  );
}

/* artifact: the artifact-card look (12px radius, small black primary, tertiary secondary) with a status chip in place of
 * the buttons once the merchant connects: status "connecting" (spinner) | "connected" (check). */
const CONNECT_STATUS_CHIP = {
  display: "inline-flex", alignItems: "center", gap: 8, height: 32, padding: "0 12px", borderRadius: 8, boxSizing: "border-box",
  border: "1px solid #DDDFE3", background: "#fff", fontSize: 14, fontWeight: 500, color: "#1E242E", animation: "fadeIn .2s ease both",
};
function ConnectCard({ pillLabel, pillIcon, heading, body, primaryLabel, onPrimary, secondaryLabel, onSecondary, artifact, status }) {
  if (artifact) return (
    <div style={{
      border: "1px solid rgba(0,0,0,0.08)", boxShadow: "0px 2px 20px 0px rgba(0,0,0,0.04)",
      borderRadius: 12, background: "#fff", padding: 16, display: "flex", flexDirection: "column", gap: 14,
      fontFamily: "'Inter', sans-serif", animation: "fadeInUp .4s cubic-bezier(.16,1,.3,1) both",
    }}>
      <AxTag leadingSlot={pillIcon} style={{ alignSelf: "flex-start", padding: "6px 10px 6px 8px" }}>{pillLabel}</AxTag>
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#1E242E", lineHeight: 1.35 }}>{heading}</div>
        <div style={{ fontSize: 14, color: "#5C6370", lineHeight: "21px", marginTop: 4 }}>{body}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {status === "connecting" && (
          <span style={CONNECT_STATUS_CHIP}>
            <span style={{ width: 13, height: 13, borderRadius: "50%", border: "2px solid #E4E6EA", borderTopColor: "#1E242E", animation: "spin .8s linear infinite", boxSizing: "border-box" }} />
            Connecting
          </span>
        )}
        {status === "connected" && (
          <span style={CONNECT_STATUS_CHIP}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3.2 3L13 4.5" stroke="#1E242E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Connected
          </span>
        )}
        {!status && (
          <React.Fragment>
            <AxButton variant="primary" onClick={onPrimary} style={{ height: 28, padding: "0 10px", fontSize: 13, fontWeight: 600 }}>{primaryLabel}</AxButton>
            {secondaryLabel && <AxButton variant="tertiary" onClick={onSecondary} style={{ height: 28, padding: "0 10px", fontSize: 13, fontWeight: 600 }}>{secondaryLabel}</AxButton>}
          </React.Fragment>
        )}
      </div>
    </div>
  );
  return (
    <div style={{
      border: "1px solid rgba(0,0,0,0.08)",
      boxShadow: "0px 2px 20px 0px rgba(0,0,0,0.04)",
      borderRadius: 8, background: "#fff", padding: "20px",
      fontFamily: "'Inter', sans-serif",
      animation: "fadeInUp .5s cubic-bezier(.16,1,.3,1) forwards",
    }}>
      <AxTag style={{ marginBottom: 14 }} leadingSlot={pillIcon}>{pillLabel}</AxTag>

      <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1A1A", margin: "0 0 8px", lineHeight: 1.3 }}>
        {heading}
      </h3>

      <div style={{ fontSize: 14, lineHeight: 1.55, color: "#5C6370", fontWeight: 450 }}>
        {body}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 20 }}>
        <AxButton variant="primary" onClick={onPrimary}>{primaryLabel}</AxButton>
        {secondaryLabel && <AxButton variant="secondary" onClick={onSecondary}>{secondaryLabel}</AxButton>}
      </div>
    </div>
  );
}

const CONNECT_PILL_ICON_SHOPIFY = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M3.5 5.5h9l-.7 7a1.5 1.5 0 0 1-1.5 1.3H5.7a1.5 1.5 0 0 1-1.5-1.3l-.7-7Z" stroke={ACCENT} strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M5.8 5.5V4.7a2.2 2.2 0 0 1 4.4 0v.8" stroke={ACCENT} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const CONNECT_PILL_ICON_EMAIL = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="2.2" y="3.8" width="11.6" height="8.4" rx="1.5" stroke={ACCENT} strokeWidth="1.2" />
    <path d="m2.8 4.8 5.2 4 5.2-4" stroke={ACCENT} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
