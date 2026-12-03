/* Module: Connect social (v2) — follows the Notion module page step by step (Consolidate channels).
 * https://app.notion.com/p/4141ae2178f58002b789c79c148eb273
 * 1. Connect Meta: the "Facebook" integration artifact, making clear Facebook, Messenger and Instagram all go
 *    through this one integration (merchants look for Instagram separately and miss it).
 * 2. Authenticate (Facebook login + permissions).
 * 3. Choose what to connect: which pages/accounts (only when the Meta account manages several — multi-select),
 *    which platforms. Message types aren't asked (review, 2026-12-01): every type is on, the closing line says
 *    what will come in, and they're editable later in Settings.
 * 4. Set the language silently (from the Meta account). 5. Create a view per connected platform (silent).
 * 6. Confirm with a clear "connected" state.
 * Win: Social channel connected. Payoff (proposed): first ticket or message received from that network.
 * Kept on request (not in the spec): "I don't use social for support" exit (win = false).
 * Sets answers: socialPages, socialPlatforms, socialInteractions, socialLanguage, views. */
(function () {
  // Simulated Meta account: two pages, one linked to an Instagram account.
  const PAGES = (ctx) => [
    { key: "main", label: ctx.brand.name + " — Facebook page + @" + ctx.brand.name.toLowerCase() + " on Instagram", instagram: true },
    { key: "events", label: ctx.brand.name + " Events — Facebook page", instagram: false },
  ];
  const PLATFORMS = [
    { key: "facebook", label: "Facebook" },
    { key: "messenger", label: "Messenger" },
    { key: "instagram", label: "Instagram" },
  ];
  // Interactions per platform (Facebook / Instagram integration settings). All on during onboarding.
  const INTERACTIONS = {
    facebook: [
      { key: "fb-comments", label: "Facebook: posts, comments and ad comments" },
      { key: "fb-recommendations", label: "Facebook: recommendations" },
      { key: "fb-mentions", label: "Facebook: mentions" },
    ],
    messenger: [
      { key: "messenger", label: "Messenger: direct messages" },
    ],
    instagram: [
      { key: "ig-comments", label: "Instagram: comments" },
      { key: "ig-dms", label: "Instagram: direct messages" },
      { key: "ig-ads", label: "Instagram: ad comments" },
      { key: "ig-mentions", label: "Instagram: mentions" },
    ],
  };
  const hasInstagram = (ctx) => PAGES(ctx).some((p) => p.instagram && (ctx.answers.socialPages || ["main"]).includes(p.key));
  const platformOptions = (ctx) => PLATFORMS.filter((p) => p.key !== "instagram" || hasInstagram(ctx));
  const pickedPlatforms = (ctx) => (ctx.answers.socialPlatforms || platformOptions(ctx).map((p) => p.key));
  const nameOf = (key) => (PLATFORMS.find((p) => p.key === key) || { label: key }).label;
  const listNames = (names) => names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  const interactionOptions = (ctx) => pickedPlatforms(ctx).flatMap((k) => INTERACTIONS[k] || []);
  // What will come in, in plain words, for the platforms picked: "messages, comments, ad comments, recommendations and mentions".
  const KINDS = { facebook: ["comments", "ad comments", "recommendations", "mentions"], messenger: ["messages"], instagram: ["messages", "comments", "ad comments", "mentions"] };
  const ORDER = ["messages", "comments", "ad comments", "recommendations", "mentions"];
  const kindsText = (ctx) => { const on = new Set(pickedPlatforms(ctx).flatMap((k) => KINDS[k] || [])); return listNames(ORDER.filter((k) => on.has(k))); };

  GaiaKit.defineModule({
    id: "connect-social", version: 2,
    name: "Connect social",
    checklist: "Connect Facebook & Instagram",
    type: "configure",
    win: "Social channel connected",
    payoff: "First ticket or message received from that network (proposed)",
    notion: "https://app.notion.com/p/4141ae2178f58002b789c79c148eb273",
    steps: [
      // 1–2. Facebook integration artifact → Meta login
      { type: "ai", delay: 600, text: "Next, social. Facebook, Messenger and Instagram all connect through one Facebook integration, so you'll only sign in once." },
      {
        type: "connect", inline: true, pill: "Facebook",
        heading: "Connect Facebook, Messenger & Instagram",
        body: "Sign in with the Meta account that manages {{brand.name}}'s pages. Instagram connects through the same login.",
        connectLabel: "Connect with Facebook",
        url: "https://www.facebook.com/login",
        secondaryLabel: "I don't use social for support",
        onSecondary: [
          { type: "user", text: "I don't use social for support" },
          { type: "ai", delay: 300, text: "No problem. You can connect it anytime from your channel settings." },
          { type: "exit-module", reason: "merchant doesn't use social", outcome: "skipped" },
        ],
      },

      // 3. What to connect
      { type: "ai", delay: 400, text: "You're signed in. Your Meta account manages 2 pages." },
      {
        type: "multi", id: "socialPages", title: "Which Meta account page should I connect?", confirmLabel: "Connect",
        options: PAGES, initial: ["main"], freeform: false, devAnswer: ["main"],
        reply: (ctx) => listNames(PAGES(ctx).filter((p) => (ctx.answers.socialPages || []).includes(p.key)).map((p) => p.label.split(" — ")[0])),
      },
      { type: "when", if: (ctx) => !hasInstagram(ctx), then: [
        { type: "ai", delay: 300, text: "Those pages aren't linked to an Instagram account, so I'll connect Facebook and Messenger. You can add Instagram later once it's linked to a page." },
      ] },
      {
        type: "multi", id: "socialPlatforms", title: "Which platforms should I connect?", confirmLabel: "Continue",
        options: platformOptions, freeform: false,
        reply: (ctx) => listNames(pickedPlatforms(ctx).map(nameOf)),
      },
      // Every message type on (no selection step); editable later in Settings.
      { type: "do", run: (ctx) => ctx.set("socialInteractions", interactionOptions(ctx).map((o) => o.key)) },
      { type: "verify", ms: 1000 },

      // 4–5. Language + per-platform views (silent)
      { type: "do", run: (ctx) => {
        const views = ctx.answers.views || [];
        const add = pickedPlatforms(ctx).map(nameOf).filter((n) => !views.includes(n));
        ctx.set("socialLanguage", "English (US)");
        ctx.set("views", views.concat(add));
      } },

      // 6. Connected state
      { type: "confirm", label: (ctx) => listNames(pickedPlatforms(ctx).map(nameOf)) + " connected" },
      { type: "ai", text: (ctx) => "Done. " + kindsText(ctx).replace(/^./, (c) => c.toUpperCase()) + " from " + listNames(pickedPlatforms(ctx).map(nameOf))
        + " now show up in your inbox" + (ctx.isDone("connect-email") ? ", next to your emails" : "")
        + ". You can change which ones create tickets anytime in Settings." },
    ],
  });
})();
