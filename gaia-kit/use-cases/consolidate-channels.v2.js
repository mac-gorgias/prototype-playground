/* Use case: Consolidate channels (v2, milestone 1). Payoff: tickets from 2+ channels received in the inbox
 * (one channel → that channel module's payoff).
 * Spec: https://app.notion.com/p/4141ae2178f580519fd3ff9dba844ad3
 * Story 1  goal question → short educational intro (modules in order + requirements) → modules.
 * Story 2  "Which channels do you want to connect first?" — Email, Social, Chat (no "Other": decided with Julien,
 *          voice / SMS / WhatsApp / contact form need advanced setup and stay out of onboarding).
 * Story 3  store first for everyone (Mac), then one module per selected channel, in order. With the v2 root story the
 *          store runs before the goal question (AI Agent needs Shopify), so the planner drops it here; a merchant
 *          not on Shopify skips the goal question and lands straight in this use case.
 * Story 4  Configure assignment → Configure assignment notification → Configure auto-closing tickets.
 * Story 5  Inbox tour → Ticket tour (sidebar).
 * Story 6  next step: on a connected Shopify store, explain AI Agent and offer Automate support. Either way the flow ends
 *          in the inbox shell, Gaia collapsed into "Ask Gaia ⌘G" in the left nav (Mac, 2026-12-02), not on Home.
 * Open: free-text single-channel routing (M2). */
(function () {
  const picked = (key) => (ctx) => (ctx.answers.channels || []).includes(key);
  const CHANNELS = [
    { key: "email", label: "Email — the public support address your customers write to", name: "email" },
    { key: "social", label: "Social — Facebook, Instagram and Messenger comments and DMs", name: "social" },
    { key: "chat", label: "Chat — install Gorgias chat on your website", name: "chat" },
  ];
  const listNames = (names) => names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  const STEP_NAMES = {
    "connect-email": "connect your support email",
    "connect-social": "connect Facebook, Messenger and Instagram",
    "connect-ecommerce-platform": "connect your store",
    "install-chat": "add chat to your website",
  };
  // Channel steps the merchant put off ("I'll do it later", sent to a developer).
  const laterSteps = (ctx) => ["connect-email", "connect-social", "install-chat"]
    .filter((id) => ctx.outcome(id) === "later").map((id) => STEP_NAMES[id]);
  const onShopify = (ctx) => ctx.answers.platform === "shopify" && ctx.isDone("connect-ecommerce-platform");
  const connectedNames = (ctx) => {
    const out = [];
    if (ctx.isDone("connect-email")) out.push("email");
    if (ctx.isDone("connect-social")) out.push("social");
    if (ctx.isDone("install-chat")) out.push("chat");
    return out;
  };

  // The flow ends in the inbox, with Gaia collapsed into "Ask Gaia" in the left nav (Mac, 2026-12-02), not on Home.
  const INBOX = { title: "Inbox", note: "The Gorgias inbox: views on the left, the ticket list in the middle." };

  GaiaKit.defineUseCase({
    id: "consolidate-channels",
    title: "Consolidate channels",
    pitch: "Bring email, social and chat into one inbox.",
    payoff: "Tickets from 2+ channels received in the inbox",
    notion: "https://app.notion.com/p/4141ae2178f580519fd3ff9dba844ad3",
    planDisplay: "line",
    // Once Gaia docks to the sidebar (tours), it stays there through the end — no full ↔ sidebar jumps.
    stickySidebar: true,
    // Progress checklist: 4 phases instead of one row per module. A phase only ticks on a win; one that ended
    // without one shows "Later" or "Skipped", and one that can't apply (e.g. a store onboarding can't connect)
    // drops off the list (Mac, 2026-11-30). `names` label the modules in a phase's note ("Chat: later").
    checklist: [
      { key: "store", label: "Connect your store", modules: ["connect-ecommerce-platform"] },
      { key: "channels", label: "Connect your channels", modules: ["connect-email", "connect-social", "install-chat"],
        names: { "connect-email": "Email", "connect-social": "Social", "install-chat": "Chat" } },
      { key: "inbox", label: "Set up your inbox", modules: ["configure-assignment", "configure-assignment-notification", "configure-auto-closing"],
        names: { "configure-assignment": "Assignment", "configure-assignment-notification": "Notifications", "configure-auto-closing": "Auto-close" } },
      { key: "tour", label: "Tour Gorgias", modules: ["inbox-tour", "ticket-tour"],
        names: { "inbox-tour": "Inbox tour", "ticket-tour": "Ticket tour" } },
    ],
    ask: [
      // No "Great" when the goal question was skipped (not on Shopify): it follows "You can connect … later on".
      { type: "ai", delay: 500, text: (ctx) => ctx.answers.goal
        ? "Great, let's get every conversation into one place so you and your team can keep up."
        : "Let's get started by getting every conversation into one place so you and your team can keep up." },
      {
        type: "multi", id: "channels", title: "Which channels do you want to connect first?", confirmLabel: "Continue",
        options: CHANNELS.map((c) => ({ key: c.key, label: c.label })),
        initial: [],
        freeform: false,
        devAnswer: ["email", "social", "chat"],
        reply: (ctx) => {
          const names = CHANNELS.filter((c) => (ctx.answers.channels || []).includes(c.key)).map((c) => c.name);
          return listNames(names).replace(/^./, (c) => c.toUpperCase());
        },
      },
    ],
    // Store first for everyone (Mac, 2026-11-18): ecommerce → channels → organize → tour.
    modules: [
      "connect-ecommerce-platform",
      { module: "connect-email", when: picked("email") },
      { module: "connect-social", when: picked("social") },
      { module: "install-chat", when: picked("chat") },
      "configure-assignment",
      "configure-assignment-notification",
      "configure-auto-closing",
      "inbox-tour",
      "ticket-tour",
    ],
    // Story 1: the modules to come, in order, and any requirements.
    intro: (ctx, modules) => {
      const ids = modules.map((m) => m.id);
      const store = ids.includes("connect-ecommerce-platform");
      const channels = ids.filter((id) => STEP_NAMES[id] && id !== "connect-ecommerce-platform").map((id) => STEP_NAMES[id]);
      const parts = [];
      if (store) parts.push("connect your store, so you'll see each customer's orders next to their tickets");
      if (channels.length) parts.push(listNames(channels) + (channels.length > 1 ? ", one at a time" : ""));
      const first = parts.length ? "Here's the plan. First we'll " + parts.join(", then ") + "." : "Your store and channels are already connected.";
      return first + " Then I'll make sure new tickets reach you, and finish with a quick tour of your inbox.";
    },
    complete: [
      { type: "ai", delay: 600, text: (ctx) => {
        const ch = connectedNames(ctx);
        const later = laterSteps(ctx);
        return (ch.length
          ? "That's it! Every new message from " + listNames(ch) + " now lands in one inbox, assigned to you."
          : "That's it! Your inbox is set up, and new tickets will be assigned to you.")
          + (later.length ? " I'll remind you to " + listNames(later) + "." : "");
      } },
    ],
    // Home once the use case is complete: no "almost complete / connect your first channel" banner, no
    // "Continue setup" into an empty thread. Says what's live and what was left for later.
    home: (ctx) => {
      const ch = connectedNames(ctx);
      const later = laterSteps(ctx);
      return {
        title: later.length ? "Your inbox is almost ready" : "Your inbox is set up",
        body: [
          ch.length ? "New messages from " + listNames(ch) + " land in your inbox." : "",
          later.length ? "Still to do: " + listNames(later) + ". Gaia will remind you." : "",
        ].filter(Boolean).join(" ") || "Your inbox is set up, and new tickets will be assigned to you.",
        actions: false,
      };
    },
    // Story 6: the merchant always gets a next step. AI Agent needs Shopify, so off Shopify it's Home.
    next: (ctx) => !onShopify(ctx) ? [{ type: "end", screen: "shell", surface: INBOX, delay: 1200 }] : [
      { type: "ai", delay: 600, text: (ctx) => {
        const ch = connectedNames(ctx);
        return "One more thing: AI Agent can answer common questions" + (ch.length ? " on " + listNames(ch) : "") + " for you, like order status and returns, and hand everything else to your team.";
      } },
      {
        type: "choice", id: "nextAction", freeform: false, title: "Want to set up AI Agent next?",
        options: [
          { key: "yes", title: "Set up AI Agent", badge: "Recommended", then: [
            { type: "ai", delay: 300, text: "Please view the Automate support prototype for the full flow." },
            { type: "end", screen: "shell", surface: INBOX, delay: 1600 },
          ] },
          { key: "no", title: "Not now", then: [{ type: "end", screen: "shell", surface: INBOX, delay: 1200 }] },
        ],
      },
    ],
  });
})();
