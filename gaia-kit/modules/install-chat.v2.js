/* Module: Install chat (v2) — follows the Notion module page step by step (Consolidate channels).
 * https://app.notion.com/p/4141ae2178f580f19f8dc6fd69fe6d7c
 * UI mode: full width, with a live preview of the chat widget in a side panel (Julien's hybrid idea).
 * 1. Link a store — `requires` runs Connect ecommerce platform first when no store is connected. If the
 *    platform can't be connected from onboarding, that module exits and chat installs with the snippet.
 * 2. Customize, pre-filled: three artifact cards, one at a time, bridged by Gaia's narration — the look (color,
 *    logo upload, chat button label) · availability (the 3 Settings modes; business hours as
 *    time ranges like Settings, shown only for "Always live during business hours")
 *    · chat settings (order management on Shopify, then language). Regrouped with Julien (2026-12-08): language isn't
 *    part of the look, and order management alone didn't need its own card. The merchant edits in place or types a change
 *    in the open composer; the preview on the right updates either way. "Confirm" saves the card.
 * 3. Install (Shopify 1-click with page targeting, or the JavaScript snippet). On Shopify, one question covers where
 *    and going live ("All pages / Some pages / Not yet"), and says it goes live right away; Gaia's "Chat is live at …" line links to the page so the
 *    merchant can check it (the installed line stays a plain grey confirmation).
 *    "Some pages" (Julien, 2026-12-02): an artifact card with URL conditions like Settings › Chat › Installation
 *    (contains / does not contain / is / is not, match at least one or all), pre-filled with help pages. "All pages"
 *    stays the default path; the card only shows for "Some pages".
 * Review 2026-12-01: chat title = store name (no Title field), language pre-filled English (editable, to be profiled
 *    later), color and logo stay editable, window size is always expanded (no option), button label copy no longer
 *    reads like an icon upload.
 * 4. WIN (chat installed on production): Gaia confirms chat is live, no merchant test. The spec's Test and Open the
 *    ticket steps are removed (per Mac, 2026-11-30): it sent the merchant off to their site mid-onboarding to prove
 *    something Gaia can check itself.
 * 6. Expand to all pages: not asked (it followed right after the merchant picked specific pages); the live line
 *    says where to widen it instead (Mac, 2026-11-30). 7. Silently create the "Chat" view.
 * The launcher docks bottom right of the screen while the preview is closed (kit `dock` step); clicking it reopens it.
 * The preview matches the product's Settings › Chat preview (Desktop / Mobile, Home / Conversation, During / Outside
 *   business hours); order management adds "Track orders" and the order chips. The brand color drives the Home gradient.
 * Payoff: First real conversation received.
 *
 * Needs prototype components (registered on GaiaKit by the prototype, candidates for the kit):
 *   ChatPreviewPanel (panel), ChatLauncherDock (dock), ChatSettingsArtifact (cards) + summarizeHours, ChatSnippetBlock (card),
 *   PageRulesArtifact (card).
 * Per Mac: no Recommended badges on chat settings questions; launcher is the round icon button.
 * Kept on request (not in the spec): "Send it to my developer".
 * Sets answers: chatLanguage, chatColor, chatLogo, chatLauncherLabel, chatLogoSrc, chatLookCard (chatTitle only if typed),
 *   chatMode (agents | hours | offline), chatHours / chatHoursText, chatAvailabilityCard, orderManagement, chatSettingsCard,
 *   chatPreviewView,
 *   chatPages (all | some | later | custom) / chatPageRules, chatPageRulesCard, chatInstall, chatDevEmail, views. */
(function () {
  const DEFAULT_COLOR = "#1E3B33"; // "crawled" from the storefront: UrbanStems' dark green
  const isShopify = (ctx) => ctx.answers.platform === "shopify";
  const isHex = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
  const chat = (ctx) => ({
    title: ctx.answers.chatTitle || ctx.brand.name,
    language: ctx.answers.chatLanguage || "English",
    mode: ctx.answers.chatMode === "offline" ? "offline" : "live",
    color: isHex(ctx.answers.chatColor) ? ctx.answers.chatColor : DEFAULT_COLOR,
    logo: ctx.answers.chatLogo !== false,
    logoSrc: ctx.answers.chatLogoSrc || null, // uploaded in the look card; null → the store logo
    launcherLabel: ctx.answers.chatLauncherLabel || null,
    size: "expanded", // not offered in onboarding (review, 2026-12-01)
    // Shown in the preview (Orders button) only once Gaia gets to chat features: not configured before (Mac, 2026-12-01).
    orderManagement: isShopify(ctx) && ctx.answers.orderManagement !== "off",
    showOrders: !!ctx.answers.chatFeaturesShown,
    view: ctx.answers.chatPreviewView || "home",
    privacy: true,
  });
  // Pinned: the preview stays open for the whole install, a click in the thread doesn't close it (Mac, 2026-12-03).
  const refresh = { type: "panel", open: "ChatPreviewPanel", props: (ctx) => chat(ctx), pinned: true };
  const dock = { type: "dock", component: "ChatLauncherDock", panel: "ChatPreviewPanel" };
  const undock = { type: "dock" };

  const LANGUAGES = ["English", "French", "Spanish", "German", "Italian", "Portuguese"];
  // Business hours, like Settings › Edit default business hours: a time zone and time ranges.
  // days: "247" | "everyday" | "mon-fri" | "weekend" | "mon" … "sun"; from / to: 24h "HH:MM".
  const DEFAULT_HOURS = { timezone: "America/New_York", ranges: [{ days: "mon-fri", from: "09:00", to: "17:00" }] };
  const hours = (ctx) => ctx.answers.chatHours || DEFAULT_HOURS;
  const hoursText = (ctx) => GaiaKit.summarizeHours ? GaiaKit.summarizeHours(hours(ctx)) : "Mon-Fri, 9:00 AM–5:00 PM";
  const withRanges = (ctx, ranges) => ({ ...hours(ctx), ranges });
  // Typed: "every day" / "weekdays" change the first range; "weekends" / "saturday" add a range (same times).
  const setDays = (ctx, days, add) => {
    const r = hours(ctx).ranges;
    const base = r[0] || DEFAULT_HOURS.ranges[0];
    if (add) return r.some((x) => x.days === days) ? hours(ctx) : withRanges(ctx, r.concat({ ...base, days }));
    if (days === "everyday" || days === "247") return withRanges(ctx, [{ ...base, days }]); // covers every day on its own
    return withRanges(ctx, [{ ...base, days }].concat(r.slice(1)));
  };
  // "9 to 6", "8am-4pm", "10:30 to 7pm" → [from, to] in 24h "HH:MM".
  const parseRange = (t) => {
    const r = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|–|to)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (!r) return null;
    const to24 = (h, m, ap, isEnd) => {
      h = Number(h);
      if (ap) { ap = ap.toLowerCase(); if (ap === "pm" && h < 12) h += 12; if (ap === "am" && h === 12) h = 0; }
      else if (isEnd && h < 12) h += 12;
      return String(h % 24).padStart(2, "0") + ":" + (Number(m || 0) >= 30 ? "30" : "00");
    };
    return [to24(r[1], r[2], r[3], false), to24(r[4], r[5], r[6], true)];
  };
  const COLOR_NAMES = { red: "#C0392B", pink: "#D6547A", rose: "#B5485D", orange: "#E07A2E", yellow: "#D9A521", green: "#2F7D4F", teal: "#1F7A7A", blue: "#2B6CB0", navy: "#1F3A5F", purple: "#683FCF", black: "#1E242E", gray: "#6B7280", grey: "#6B7280" };
  const on = (v) => (v ? "on" : "off");

  // One setting changed (in a card or typed in the composer) → save it and refresh the preview.
  // `view` switches the preview: Orders when order management turns on, the home otherwise.
  const update = (ctx, key, value, view) => {
    ctx.set(key, value);
    if (key === "chatHours") ctx.set("chatHoursText", hoursText(ctx));
    if (view) ctx.set("chatPreviewView", view);
    ctx.openPanel("ChatPreviewPanel", chat(ctx));
  };

  // Typed changes while a card is open: "use #2B6CB0", "hide the logo", "title "UrbanStems Help"", "compact",
  // "offline only", "every day", "turn on the FAQ"… Returns Gaia's reply.
  const applyText = (ctx, t) => {
    let changed = false;
    const ch = (key, value, view) => { update(ctx, key, value, view); changed = true; };
    const hex = (t.match(/#?[0-9a-f]{6}\b/i) || [])[0];
    const named = Object.keys(COLOR_NAMES).find((n) => new RegExp("\\b" + n + "\\b", "i").test(t));
    if (hex) ch("chatColor", hex[0] === "#" ? hex : "#" + hex);
    else if (named && /colou?r|make it|use|brand/i.test(t)) ch("chatColor", COLOR_NAMES[named]);
    const quoted = (t.match(/["“]([^"”]{1,30})["”]/) || [])[1];
    if (quoted) ch(/title|name/i.test(t) ? "chatTitle" : "chatLauncherLabel", quoted);
    if (/(no|remove|without|hide)( the)? logo/i.test(t)) ch("chatLogo", false);
    else if (/(add|show|bring back)( the)? logo/i.test(t)) ch("chatLogo", true);
    const lang = LANGUAGES.find((l) => new RegExp("\\b" + l + "\\b", "i").test(t));
    if (lang) ch("chatLanguage", lang);
    if (/offline/i.test(t)) ch("chatMode", "offline");
    else if (/agents? (are |is )?available/i.test(t)) ch("chatMode", "agents");
    else if (/\blive\b/i.test(t)) ch("chatMode", "hours");
    if (/24\/7|always open|all the time/i.test(t)) ch("chatHours", setDays(ctx, "247"));
    else if (/every ?day|7 days|all week/i.test(t)) ch("chatHours", setDays(ctx, "everyday"));
    else if (/weekends?/i.test(t)) ch("chatHours", setDays(ctx, "weekend", true));
    else if (/saturday/i.test(t)) ch("chatHours", setDays(ctx, "sat", true));
    else if (/sunday/i.test(t)) ch("chatHours", setDays(ctx, "sun", true));
    else if (/weekdays|monday to friday|mon(day)?.{0,3}fri/i.test(t)) ch("chatHours", setDays(ctx, "mon-fri"));
    const range = parseRange(t);
    if (range) ch("chatHours", withRanges(ctx, hours(ctx).ranges.map((x) => (x.days === "247" ? x : { ...x, from: range[0], to: range[1] }))));
    const off = /\b(off|disable|remove|hide|no|without|don't|stop)\b/i.test(t);
    if (/order/i.test(t) && isShopify(ctx)) ch("orderManagement", on(!off), off ? "home" : "orders");
    return changed ? "Done, I've updated it. You can see it in the preview." : "I can't change that here yet, but you can edit it right in the card.";
  };

  const artifact = (id, props, on) => ({
    type: "card", id, component: "ChatSettingsArtifact", await: true, delay: 300,
    events: { onApprove: "approve" }, resolvedProp: "approved", devAnswer: "approve",
    style: { marginTop: 4, marginBottom: 16 },
    chatPlaceholder: "Ask for a change...",
    onChat: applyText,
    props, on: { approve: [{ type: "user", text: "Confirm" }].concat(on) },
  });

  const LOOK_CARD = artifact("chatLookCard", (ctx) => {
    const c = chat(ctx);
    return {
      title: "Chat look",
      description: "Pulled from " + ctx.brand.domain + ".",
      rows: [
        { kind: "color", label: "Brand color", value: ctx.answers.chatColor != null ? ctx.answers.chatColor : c.color, swatches: [DEFAULT_COLOR, "#B5485D", "#2B6CB0", "#1E242E"], onChange: (v) => update(ctx, "chatColor", v) },
        { kind: "logo", label: "Logo", desc: "Shown at the top of the chat", value: c.logo ? (c.logoSrc || "urbanstems-logo.png") : null,
          onChange: (src) => { ctx.set("chatLogoSrc", src || null); update(ctx, "chatLogo", !!src); } },
        { kind: "text", label: "Chat button label", desc: "Optional text next to the chat button, bottom right of your site", value: ctx.answers.chatLauncherLabel || "", placeholder: "e.g. Need help?", onChange: (v) => update(ctx, "chatLauncherLabel", v) },
      ],
    };
  }, [{ type: "confirm", label: "Chat look saved" }]);

  // Defaults to the first option, "Live when agents are available" (Mac, 2026-12-01).
  const AVAILABILITY_CARD = artifact("chatAvailabilityCard", (ctx) => {
    const mode = ctx.answers.chatMode || "agents";
    return {
      title: "Chat availability",
      description: "When shoppers can start a live chat, and what happens outside business hours.",
      rows: [
        { kind: "radio", label: "Availability", value: mode, onChange: (v) => update(ctx, "chatMode", v), options: [
          { key: "agents", title: "Live when agents are available", desc: "Shoppers can only send live chat messages when an agent is available in Gorgias." },
          { key: "hours", title: "Always live during business hours", desc: "Shoppers can always send live chat messages during business hours." },
          { key: "offline", title: "Offline (capture messages only)", desc: "Shoppers can only leave messages through the offline form." },
        ] },
        // Business hours only drive the "Always live during business hours" mode.
        mode === "hours" && { kind: "hours", label: "Business hours", desc: "Outside these hours, shoppers can leave a message.", value: hours(ctx), onChange: (v) => update(ctx, "chatHours", v) },
      ],
    };
  }, [{ type: "do", run: (ctx) => ctx.set("chatHoursText", hoursText(ctx)) },
    { type: "confirm", label: (ctx) => ({
      agents: "Live chat on when an agent is available",
      hours: "Live chat during business hours: " + hoursText(ctx),
      offline: "Offline capture on: you'll reply by email",
    })[ctx.answers.chatMode || "agents"] }]);

  // Chat settings (Julien/Mac, 2026-12-08): order management on Shopify, then language — the only automation feature
  // in scope (Notion spec). Quick replies / Flows are being sunset, so they're not shown.
  const SETTINGS_CARD = artifact("chatSettingsCard", (ctx) => ({
    title: "Chat settings",
    rows: [
      isShopify(ctx) && { kind: "toggle", label: "Order management", desc: "Customers track and cancel orders, or report an issue, in the chat", value: chat(ctx).orderManagement, onChange: (v) => update(ctx, "orderManagement", on(v), v ? "orders" : "home") },
      { kind: "select", label: "Language", value: chat(ctx).language, options: LANGUAGES.map((l) => ({ key: l, title: l })), onChange: (v) => update(ctx, "chatLanguage", v) },
    ],
  }), [{ type: "confirm", label: (ctx) => (isShopify(ctx) ? "Order management " + (chat(ctx).orderManagement ? "on" : "off") + ", chat" : "Chat")
    + " in " + chat(ctx).language }]);

  // The page chat is on, linked in Gaia's "Chat is live at …" line so the merchant can check it (review, 2026-12-01).
  const pageUrl = (ctx) => "https://" + ctx.brand.domain;
  // "Some pages": suggested rule, editable (Julien, 2026-12-02). URL contains any of the usual help pages.
  const DEFAULT_PAGE_RULES = { match: "any", rules: ["help", "contact", "faq", "returns", "order-tracking"].map((value) => ({ op: "contains", value })) };
  const pageRules = (ctx) => ctx.answers.chatPageRules || DEFAULT_PAGE_RULES;
  const PAGE_RULES_CARD = {
    type: "card", id: "chatPageRulesCard", component: "PageRulesArtifact", await: true, delay: 300,
    events: { onSave: "save", onAllPages: "all" }, devAnswer: "save",
    style: { marginTop: 4, marginBottom: 16 },
    props: (ctx) => ({
      description: "Chat shows on pages whose URL matches these conditions. Edit them, or add more.",
      value: pageRules(ctx),
      resolved: ctx.answers.chatPageRulesCard || false, // the outcome ("save" | "all"), stored under the card id
      onChange: (v) => ctx.set("chatPageRules", v),
    }),
    on: {
      save: [{ type: "user", text: "Confirm" }],
      all: [{ type: "user", text: "Show on all pages" }, { type: "do", run: (ctx) => ctx.set("chatPages", "all") }],
    },
  };
  const pageLink = (ctx) => "[" + pageUrl(ctx).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "") + "](" + pageUrl(ctx) + ")";
  const installedLabel = (ctx) => {
    if (ctx.answers.chatPages === "some") {
      const n = pageRules(ctx).rules.length;
      return "Chat installed on " + ctx.brand.domain + " (" + n + " page condition" + (n !== 1 ? "s" : "") + ")";
    }
    if (ctx.answers.chatPages === "custom") return "Chat installed on " + ctx.brand.domain + " (" + ctx.answers.chatPagesText + ")";
    return "Chat installed on all pages of " + ctx.brand.domain;
  };

  // Chat is live → module win. No merchant test (see header).
  const LIVE = [
    { type: "win" },
    // Targeted install: say where it's live and how to widen it, instead of asking again right after the
    // merchant chose specific pages (Mac, 2026-11-30).
    { type: "ai", delay: 400, text: (ctx) => ctx.answers.chatPages === "some" || ctx.answers.chatPages === "custom"
      ? "Chat is live on " + pageLink(ctx) + (ctx.answers.chatPages === "some" ? ", on the pages that match your conditions" : "") + ". New conversations will land in your inbox, and you can show chat on every page anytime from Settings › Chat."
      : "Chat is live at " + pageLink(ctx) + ". New conversations will land in your inbox." },
  ];

  // Defer the install ("Not yet", "I'll do it later"): no win, Gaia reminds the merchant later.
  const LATER = [
    { type: "ai", delay: 300, text: (ctx) => isShopify(ctx)
      ? "No problem, chat stays off for now. I'll remind you to turn it on later, or you can do it anytime from Settings › Chat."
      : "No problem, let's leave chat for now. I'll remind you to add it later, and the snippet stays in Settings › Chat." },
    { type: "panel" },
    undock,
    { type: "exit-module", reason: "chat install deferred", outcome: "later" },
  ];

  const SHOPIFY_INSTALL = [
    // One question for where + go-live, and it says chat goes live on the store right away (Mac, 2026-12-01).
    { type: "ai", delay: 600, text: "Your store is on Shopify, so I can add chat to your theme in one click. It goes live on your store as soon as you choose, so you can start on a few pages to try it out first." },
    {
      type: "choice", id: "chatPages", title: "Where should chat go live on {{brand.domain}}?",
      subtitle: "Shoppers will see it right away.",
      options: [
        { key: "all", title: "All pages" },
        { key: "some", title: "Some pages", then: [
          { type: "ai", delay: 300, text: "I've suggested the pages where shoppers usually need help. Edit the conditions or add your own." },
          PAGE_RULES_CARD,
        ] },
        { key: "later", title: "Not yet", then: LATER },
      ],
      // "Something else..." (e.g. "only on product pages")
      freeformKey: "custom",
      freeform: { then: [{ type: "ai", delay: 300, text: "Got it, I'll set it up that way." }] },
    },
    { type: "verify", ms: 1200 },
    { type: "confirm", label: installedLabel },
    { type: "group", steps: LIVE },
  ];

  const SNIPPET_INSTALL = [
    { type: "ai", delay: 600, text: "To add chat to your site, paste this snippet just before the closing </body> tag on every page where it should show." },
    { type: "card", component: "ChatSnippetBlock", props: (ctx) => ({ appId: ctx.brand.domain.split(".")[0] + "-chat" }) },
    {
      type: "choice", id: "chatInstall", title: "How do you want to add it?",
      options: [
        { key: "self", title: "I'll paste it myself", then: [
          { type: "choice", title: "Pasted the snippet?", freeform: false, options: [{ key: "done", title: "Yes, it's on my site" }] },
          { type: "verify", ms: 1200 },
          { type: "confirm", label: "Chat detected on {{brand.domain}}" },
          { type: "group", steps: LIVE },
        ] },
        { key: "developer", title: "Send it to my developer", then: [
          { type: "ai", delay: 300, text: "What's their email?" },
          { type: "input", id: "chatDevEmail", placeholder: "e.g. dev@{{brand.domain}}", devAnswer: (ctx) => "dev@" + ctx.brand.domain },
          { type: "confirm", label: "Instructions sent to {{answers.chatDevEmail}}" },
          { type: "ai", delay: 300, text: "Done. Once they've added it, the first chat from your site will show up in your inbox." },
          { type: "panel" },
          undock,
          { type: "exit-module", reason: "developer installs later", outcome: "later" },
        ] },
        { key: "later", title: "I'll do it later", then: LATER },
      ],
      // Anything typed here also defers the install: never claim chat is live when it isn't (Mac, 2026-11-30).
      freeform: { then: LATER },
    },
  ];

  GaiaKit.defineModule({
    id: "install-chat", version: 2,
    name: "Install chat",
    checklist: "Install chat on your website",
    type: "configure",
    win: "Chat installed on production",
    payoff: "First real conversation received",
    requires: ["connect-ecommerce-platform"],
    notion: "https://app.notion.com/p/4141ae2178f580f19f8dc6fd69fe6d7c",
    steps: [
      // 1. Store link (one store → silent)
      { type: "ai", delay: 600, text: (ctx) => isShopify(ctx)
        ? "Now let's add chat to " + ctx.brand.domain + ". I've linked it to your Shopify store and set it up from your site, so you can see it on the right as we go."
        : "Now let's add chat to " + ctx.brand.domain + ". I've set it up from your site, so you can see it on the right as we go." },
      refresh,
      dock,

      // 2a. The look
      { type: "ai", delay: 500, text: "First, how it looks. I've used your brand color and logo from {{brand.domain}}. Change anything in the card, or tell me below, and the preview updates as you go." },
      LOOK_CARD,

      // 2b. Availability
      { type: "ai", delay: 600, text: "Next, when your team can answer. I've made chat live whenever an agent is available in Gorgias. When no one is, shoppers can leave a message." },
      AVAILABILITY_CARD,

      // 2c. Chat settings: language, plus order management on Shopify
      { type: "when", if: isShopify, then: [
        { type: "ai", delay: 600, text: "Last, a couple of settings. I've turned on order management, so customers can track and cancel their orders, or report an issue, right in the chat. You can see it in the preview. I've also set the language to English." },
        { type: "do", run: (ctx) => { ctx.set("chatFeaturesShown", true); if (chat(ctx).orderManagement) ctx.set("chatPreviewView", "orders"); } },
        refresh,
      ], else: [
        { type: "ai", delay: 600, text: "Last, the language. I've set it to English. Change it in the card if your shoppers mostly write in another language." },
      ] },
      SETTINGS_CARD,

      // 3–4. Install, then chat is live (win)
      { type: "when", if: isShopify, then: SHOPIFY_INSTALL, else: SNIPPET_INSTALL },

      // 7. Channel view (silent), close the preview
      { type: "do", run: (ctx) => { const v = ctx.answers.views || []; if (!v.includes("Chat")) ctx.set("views", v.concat("Chat")); } },
      { type: "panel" },
      undock,
    ],
  });
})();
