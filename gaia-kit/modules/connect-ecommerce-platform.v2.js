/* Module: Connect ecommerce platform (v2) — v1 plus copy for when it runs as Install chat's requirement
 * (Install chat page, step 1: "No store: run Connect ecommerce platform first… it makes the chat installation
 * simpler. If the platform can't be connected from onboarding, skip and install with the JavaScript snippet").
 * Copy adapts: AI Agent in the plan → AI framing (unchanged from v1); otherwise channel framing (Consolidate channels
 * runs it first for everyone), with the chat install benefit when chat is in the plan.
 * Before the goal question (root story v2 runs it first: AI Agent needs Shopify, review 2026-12-01) no use case is
 * picked yet, so the copy is neutral and the non-Shopify exit just says where to connect it later.
 * OPEN: one-click connect for platforms other than Shopify (to confirm); they exit "n/a" for now.
 * Win: Ecommerce platform connected. Sets answers: platform / platformText. */
(function () {
  const beforeGoal = (ctx) => !ctx.answers.useCase;
  const forAI = (ctx) => ctx.plan.has("configure-ai-agent-support");
  const forChat = (ctx) => !forAI(ctx) && ctx.plan.has("install-chat");
  const OPTIONS = [
    { key: "shopify", title: "Shopify", badge: "Recommended" },
    { key: "woocommerce", title: "WooCommerce" },
    { key: "bigcommerce", title: "BigCommerce" },
    { key: "magento", title: "Magento" },
    { key: "prestashop", title: "Prestashop" },
  ];
  const OTHER = [
    {
      type: "ai", delay: 300,
      text: (ctx) => {
        const on = ctx.answers.platform && ctx.answers.platform !== "other" ? ctx.answers.platformText : "that platform";
        // Positive framing: what they can do, not what they can't (Mac, 2026-12-01).
        if (beforeGoal(ctx)) return "Got it. You can connect " + (on === "that platform" ? "your store" : on) + " from your apps page later on.";
        if (forChat(ctx)) return "Got it. I can't connect " + on + " from here yet, so we'll add chat to your site with a code snippet instead.";
        if (!forAI(ctx)) return "No worries! You can connect your ecommerce platform later from your apps page.";
        const next = ctx.plan.has("connect-email") && !ctx.isDone("connect-email")
          ? " Let's still connect your support inbox so customer emails come into Gorgias."
          : "";
        return "Got it. AI Agent only works with Shopify for now, so we can't set it up" + (on === "that platform" ? "" : " on " + on) + " yet." + next;
      },
    },
    // Can't be done from onboarding → "n/a": the store phase leaves the checklist instead of ticking (Mac, 2026-11-30).
    { type: "exit-module", reason: "platform can't be connected from onboarding", outcome: "n/a" },
  ];
  GaiaKit.defineModule({
    id: "connect-ecommerce-platform", version: 2,
    name: "Connect ecommerce platform",
    checklist: "Connect your store",
    type: "configure",
    win: "Ecommerce platform connected",
    payoff: null,
    unlocks: ["configure-ai-agent-support"],
    notion: "https://app.notion.com/p/4141ae2178f580db8c35d6d99fe45cd7",
    steps: [
      {
        type: "ai", delay: 600,
        text: (ctx) => {
          if (beforeGoal(ctx)) return "Let's start with your store, so everything we set up is built around how your business works.";
          if (forChat(ctx)) return "Let's start with your store. It shows each customer's orders next to their tickets, and on Shopify you'll be able to install chat in one click.";
          if (forAI(ctx)) return "Let's start with your store.";
          return "Let's start with your store. Connecting it shows each customer's orders next to their tickets, whichever channel they write from.";
        },
      },
      {
        type: "choice", id: "platform", label: "platform-choice", tag: "platform", delay: 800,
        title: "Which ecommerce platform are you on?",
        options: (ctx) => OPTIONS.map((o) => ({
          ...o,
          badge: ctx.answers.platformRetry ? undefined : o.badge,
          then: o.key === "shopify" ? [
            {
              type: "connect", inline: true, pill: "Ecommerce", icon: "shopify",
              heading: "Connect your Shopify store",
              body: "Connect Shopify so I can pull in your products, orders, and customer info.",
              connectLabel: "Connect Shopify",
              url: "https://apps.shopify.com/helpdesk?st_source=autocomplete&surface_detail=autocomplete_apps",
              secondaryLabel: "Use a different platform",
              onSecondary: [
                { type: "retract", tag: "platform" },
                { type: "set", values: { platformRetry: true } },
                { type: "goto", to: "platform-choice" },
              ],
              connectedLabel: "Connected to Shopify",
            },
            {
              type: "ai", delay: 600,
              text: (ctx) => {
                if (beforeGoal(ctx)) return "That's your store connected. Your products, orders and customer info are now in Gorgias.";
                if (forChat(ctx)) return "That's your store connected. Orders will show next to every ticket, and chat will install in one click.";
                if (!forAI(ctx)) return "Got it. Your products, orders and customer info are now available in Gorgias.";
                return "That's your store connected. AI Agent can now look up orders, products and customers.";
              },
            },
          ] : OTHER,
        })),
        devAnswer: "shopify",
        freeform: { then: OTHER },
      },
    ],
  });
})();
