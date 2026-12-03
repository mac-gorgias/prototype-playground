/* Module: Connect email (v2) — follows the Notion module page step by step (Consolidate channels).
 * https://app.notion.com/p/4141ae2178f580699f6eef11113e8d58
 * 1. Ask for the support address. 2. Detect the provider: a public @gmail / @outlook address goes straight to its
 *    sign-in card; a custom domain gets an MX check (simulated), then also goes straight to the detected provider's
 *    sign-in card, or into forwarding with the reason. No method question once the provider is known (review,
 *    2026-12-01); the sign-in card keeps "Use email forwarding instead".
 * 3. Connect: Gmail / Outlook sign-in, or email forwarding. → WIN (domain verification doesn't block it).
 * 4. Verify the domain (custom domains only). 5. Silently create the "Email" view (Inbox tour refers to it).
 * Also used by Automate support (since 2026-12-01): AI Agent opener when configure-ai-agent-support is in the plan.
 * Win: Email connected. Payoff: First ticket received by email.
 * Sets answers: supportEmail, emailProvider, inbox / inboxText, dnsDone, views. */
(function () {
  const PUBLIC_DOMAINS = ["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "yahoo.com", "icloud.com"];
  const address = (ctx) => (ctx.answers.supportEmail || ctx.brand.forwarding.supportEmail).trim();
  const domainOf = (ctx) => (address(ctx).split("@")[1] || "").toLowerCase();
  const isPublic = (ctx) => PUBLIC_DOMAINS.includes(domainOf(ctx));
  // Simulated MX lookup: public Gmail/Outlook addresses map to their provider; the brand's own domain is on
  // Google Workspace; any other custom domain falls back to forwarding.
  const detect = (ctx) => {
    const d = domainOf(ctx);
    if (d === "gmail.com" || d === "googlemail.com") return "gmail";
    if (["outlook.com", "hotmail.com", "live.com"].includes(d)) return "microsoft";
    if (d === (ctx.brand.forwarding.domain || ctx.brand.domain)) return "gmail";
    return "forwarding";
  };
  const PROVIDER_LINE = {
    gmail: (ctx) => isPublic(ctx) ? "That's a Gmail address, so you can sign in with Google." : domainOf(ctx) + " is on Google Workspace, so you can sign in with Google.",
    microsoft: (ctx) => isPublic(ctx) ? "That's an Outlook address, so you can sign in with Microsoft." : domainOf(ctx) + " is on Microsoft 365, so you can sign in with Microsoft.",
    forwarding: (ctx) => domainOf(ctx) + " isn't on Google or Microsoft, so we'll use email forwarding. It works with any provider.",
  };
  const addView = (name) => ({ type: "do", run: (ctx) => {
    const views = ctx.answers.views || [];
    if (!views.includes(name)) ctx.set("views", views.concat(name));
  } });

  const FORWARDING = [
    { type: "ai", text: (ctx) => "Here's how forwarding works: emails sent to " + address(ctx) + " are forwarded to Gorgias and become tickets. Your customers keep writing to the same address." },
    { type: "ai", text: "Add this forwarding address in your email provider's settings. The video shows where." },
    { type: "card", component: "ForwardingInstructions" },
    {
      type: "choice", label: "fwd-steps", title: "Added the forwarding address?",
      options: [{ key: "verify", title: "Verify forwarding" }],
      freeform: { then: [
        { type: "ai", text: "No problem. The video and Help Center guide cover each email provider. Once you've added the forwarding address, let me know and I'll check it." },
        { type: "goto", to: "fwd-steps" },
      ] },
    },
    { type: "verify", ms: 1100 },
    { type: "confirm", label: "Email forwarding verified" },
  ];

  const connectWith = (name, url) => [{
    type: "connect", inline: true, pill: "Email", icon: "email",
    heading: "Connect your " + name + " inbox",
    body: (ctx) => "Sign in with " + (name === "Gmail" ? "Google" : "Microsoft") + " so new emails to " + address(ctx) + " come straight into Gorgias.",
    connectLabel: "Connect " + name,
    url,
    secondaryLabel: "Use email forwarding instead",
    onSecondary: [
      { type: "retract", tag: "inbox" },
      { type: "user", text: "Email forwarding", tag: "inbox" },
      { type: "set", values: { inbox: "forwarding", inboxText: "Email forwarding" } },
      { type: "group", steps: FORWARDING },
    ],
    connectedLabel: name + " inbox connected",
  }];

  const DOMAIN = [
    { type: "ai", delay: 600, text: (ctx) => "One more thing: verify " + domainOf(ctx) + " so replies sent from Gorgias reach your customers' inboxes, not their spam folders. Add these records where you manage your domain's DNS." },
    { type: "card", component: "DnsRecordsTable", props: { provider: "your DNS provider" } },
    { type: "card", component: "SupportLine", props: (ctx) => ({ href: ctx.brand.forwarding.helpUrl, linkText: "Help Center documentation here" }) },
    {
      type: "choice", id: "dnsDone", label: "dns-done", title: "Added the records?",
      options: [
        { key: "verified", title: "Verify domain", then: [{ type: "verify", ms: 1200 }, { type: "confirm", label: (ctx) => domainOf(ctx) + " verified" }] },
        { key: "later", title: "I'll do it later", then: [{ type: "ai", text: "No problem. DNS changes can take up to 48 hours to apply, so you can verify it later from your email settings. Your inbox already works in the meantime." }] },
      ],
      freeform: { then: [
        { type: "ai", text: "Got it. DNS changes can be fiddly, and they can take up to 48 hours to apply. The documentation above walks through it, and you can finish this later from your email settings." },
        { type: "goto", to: "dns-done" },
      ] },
    },
  ];

  GaiaKit.defineModule({
    id: "connect-email", version: 2,
    name: "Connect email",
    checklist: "Connect support email",
    type: "configure",
    win: "Email connected",
    payoff: "First ticket received by email",
    unlocks: ["configure-ai-agent-support"],
    notion: "https://app.notion.com/p/4141ae2178f580699f6eef11113e8d58",
    steps: [
      // 1. Support address
      { type: "ai", delay: 600, text: (ctx) => {
        const first = ctx.plan.modules[0] === "connect-email";
        // Automate support (AI Agent in the plan): same opener as v1.
        if (ctx.plan.has("configure-ai-agent-support")) return (first ? "Let's start by connecting" : "Next, let's connect") + " the inbox your customers already email. AI Agent will reply from it, but not until you say so. What's the address they write to?";
        return (first ? "Let's start with email." : "Next, email.") + " What's the address your customers write to?";
      } },
      { type: "input", id: "supportEmail", placeholder: "e.g. {{brand.forwarding.supportEmail}}", devAnswer: (ctx) => ctx.brand.forwarding.supportEmail },

      // 2. Provider detection. A public @gmail / @outlook address needs no lookup; a custom domain gets an MX check.
      { type: "do", run: (ctx) => ctx.set("emailProvider", detect(ctx)) },
      { type: "when", if: (ctx) => !isPublic(ctx), then: [
        { type: "ai", delay: 300, text: (ctx) => "Let me check where " + domainOf(ctx) + " email is hosted." },
        { type: "verify", ms: 1200 },
      ] },
      // Says what was detected and why (forwarding: "isn't on Google or Microsoft… works with any provider").
      { type: "ai", delay: 300, text: (ctx) => PROVIDER_LINE[ctx.answers.emailProvider](ctx) },
      // Straight to the detected provider's sign-in card (it offers forwarding instead), or into forwarding.
      { type: "branch", on: "emailProvider", cases: {
        gmail: [{ type: "set", values: { inbox: "gmail", inboxText: "Gmail" } }, ...connectWith("Gmail", "https://accounts.google.com/o/oauth2/auth")],
        microsoft: [{ type: "set", values: { inbox: "microsoft", inboxText: "Outlook" } }, ...connectWith("Outlook", "https://login.microsoftonline.com/common/oauth2/v2.0/authorize")],
      }, default: [{ type: "set", values: { inbox: "forwarding", inboxText: "Email forwarding" } }, ...FORWARDING] },

      // 3. Connected
      { type: "ai", text: (ctx) => "Done. New emails to " + address(ctx) + " now show up in Gorgias as tickets." },
      { type: "win" },

      // 4. Domain verification (custom domains only)
      { type: "when", if: (ctx) => !isPublic(ctx), then: DOMAIN },

      // 5. Channel view (silent)
      addView("Email"),
    ],
  });
})();
