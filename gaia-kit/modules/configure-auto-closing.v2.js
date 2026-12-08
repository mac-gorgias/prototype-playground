/* Module: Configure auto-closing tickets (v2) — follows the Notion module page (Consolidate channels, Story 4).
 * https://app.notion.com/p/4161ae2178f580a29f42c64668021b62
 * Rules in one group (Mac, 2026-12-02): this module's rules are listed in the "Organize and monitor your inbox" card that
 * Configure assignment shows (see `rules` below), instead of text → card → text → card.
 *   · "[Auto-close] Auto-close spam emails" — on by default, only when email is connected (Story 4 AC).
 *   · Social auto-close (comments, story mentions, giveaway replies) — off by default, no tag, only when social is connected;
 *     the merchant turns on the ones they want in the card.
 * Each row's "View" opens the RulePanel (WHEN / IF / THEN, enabled switch).
 * Steps: silent. Apply what's on (+ one view of auto-closed social tickets); nothing on → no win (skipped).
 * Not available (hidden from the checklist) when neither email nor social is connected.
 * Win: Auto-close configured. Payoff: First ticket auto-closed.
 * Needs the prototype components RuleGroupCard and RulePanel (registered on GaiaKit by the prototype).
 * Rule state: answers["rule:<key>"] (true / false; unset → its default). Sets answers: socialAutoClose, views. */
(function () {
  const SOCIAL_RULES = [
    { key: "comments", label: "Social comments that aren't leads or support requests",
      rule: "[Auto Close] Close non-support social comments", if: "The comment isn't a lead or a support request",
      title: "Close non-support social comments", desc: "Closes comments that aren't leads or support requests." },
    { key: "stories", label: "Mentions of your handle in Instagram stories",
      rule: "[Auto Close] Close Instagram story mentions", if: "The message is an Instagram story mention",
      title: "Close Instagram story mentions", desc: "Closes story mentions, which rarely need a reply." },
    { key: "giveaways", label: "Replies to Instagram giveaways",
      rule: "[Auto Close] Close Instagram giveaway replies", if: "The comment replies to a giveaway post",
      title: "Close Instagram giveaway replies", desc: "Closes replies to your giveaway posts." },
  ];
  const socialConnected = (ctx) => ctx.isDone("connect-social");
  const emailConnected = (ctx) => ctx.isDone("connect-email");
  const SPAM_RULE = { key: "spam", icon: "spam", defaultOn: true,
    rule: "[Auto-close] Auto-close spam emails", if: "The email is spam, a newsletter or an automated message",
    title: "Auto-close spam emails", desc: "Leverage AI to close tickets that don't need an answer from agents." };
  const SOCIAL_ICONS = { comments: "comment", stories: "story", giveaways: "gift" };
  const isOn = (ctx, r) => { const v = ctx.answers["rule:" + r.key]; return v === undefined ? !!r.defaultOn : v; };
  const openRule = (ctx, r) => ctx.openPanel("RulePanel", {
    title: r.title,
    rule: { name: "Rule: " + r.rule, when: "Ticket created", if: r.if, then: [{ action: "Close ticket" }, { action: "Add tags", value: "auto-close" }] },
    enabled: isOn(ctx, r), onToggle: (v) => ctx.set("rule:" + r.key, v),
  });
  const row = (ctx, r) => ({ key: r.key, icon: r.icon || SOCIAL_ICONS[r.key], title: r.title, desc: r.desc, defaultOn: !!r.defaultOn, open: () => openRule(ctx, r) });
  const socialOn = (ctx) => SOCIAL_RULES.filter((r) => isOn(ctx, r)).map((r) => r.key);

  GaiaKit.defineModule({
    id: "configure-auto-closing", version: 2,
    name: "Configure auto-closing tickets",
    checklist: "Auto-close spam",
    type: "configure",
    win: "Auto-close configured",
    payoff: "First ticket auto-closed",
    notion: "https://app.notion.com/p/4161ae2178f580a29f42c64668021b62",
    available: (ctx) => emailConnected(ctx) || socialConnected(ctx),
    lockedSteps: [],
    // Rows for the "Organize and monitor your inbox" card (shown by Configure assignment).
    rules: (ctx) => [].concat(emailConnected(ctx) ? [row(ctx, SPAM_RULE)] : [], socialConnected(ctx) ? SOCIAL_RULES.map((r) => row(ctx, r)) : []),
    steps: [
      { type: "do", run: (ctx) => {
        ctx.set("socialAutoClose", socialConnected(ctx) ? socialOn(ctx) : []);
        const v = ctx.answers.views || [];
        if (ctx.answers.socialAutoClose.length && !v.includes("Auto-closed social")) ctx.set("views", v.concat("Auto-closed social"));
      } },
      // Nothing on → nothing configured: no win, the phase shows it as skipped.
      { type: "when", if: (ctx) => !((emailConnected(ctx) && isOn(ctx, SPAM_RULE)) || ctx.answers.socialAutoClose.length), then: [
        { type: "exit-module", reason: "no auto-close rule on", outcome: "skipped" },
      ] },
    ],
  });
})();
