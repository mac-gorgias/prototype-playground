/* Module: Configure assignment notification (v2) — follows the Notion module page (Consolidate channels, Story 4).
 * https://app.notion.com/p/4161ae2178f58006b071e2e2381f28be
 * 1. Loop check: skipped when the merchant's email is a connected support address (notification email →
 *    new ticket → new notification…). 2–3. "Assignment notification by email" (one branch per real user) is
 *    created silently, as the spec says. It's listed (on by default) in the "Organize and monitor your inbox" card that
 *    Configure assignment shows (Mac, 2026-12-02), where "View" opens it in the RulePanel.
 * Win: Assignment notification rule enabled. Payoff (proposed): first assignment notification email sent.
 * userEmail comes from the account (scenario), else "you@<domain>". */
(function () {
  const userEmail = (ctx) => (ctx.answers.userEmail || "you@" + ctx.brand.domain).toLowerCase();
  const connectedAddresses = (ctx) => [ctx.answers.supportEmail, ctx.isDone("connect-email") && !ctx.answers.supportEmail ? ctx.brand.forwarding.supportEmail : null]
    .filter(Boolean).map((a) => a.trim().toLowerCase());
  const multiUser = (ctx) => /@/.test(ctx.answers.teammates || "");
  const isOn = (ctx) => ctx.answers["rule:notify"] !== false;

  GaiaKit.defineModule({
    id: "configure-assignment-notification", version: 2,
    name: "Configure assignment notification",
    checklist: "Get notified about new tickets",
    type: "configure",
    win: "Assignment notification rule enabled",
    payoff: "First assignment notification email sent (proposed)",
    notion: "https://app.notion.com/p/4161ae2178f58006b071e2e2381f28be",
    // 1. Loop check — locked (no steps, no win) when the user's email is a connected support address.
    available: (ctx) => !connectedAddresses(ctx).includes(userEmail(ctx)),
    lockedSteps: [],
    // Row for the "Organize and monitor your inbox" card (shown by Configure assignment). On by default.
    rules: (ctx) => [{
      key: "notify", icon: "notify", title: "Assignment notifications", defaultOn: true,
      desc: multiUser(ctx) ? "Emails each person when a ticket is assigned to them." : "Emails you when a ticket is assigned to you.",
      open: () => ctx.openPanel("RulePanel", {
        title: "Assignment notifications",
        rule: { name: "Rule: Assignment notification by email", when: "Ticket assigned", then: [{ action: "Send email", value: "to the assigned agent" }] },
        enabled: isOn(ctx), onToggle: (v) => ctx.set("rule:notify", v),
      }),
    }],
    // 2–3. The rule is created silently; the merchant reviews it in the rules card. Switched off there → no win.
    steps: [
      { type: "when", if: (ctx) => !isOn(ctx), then: [{ type: "exit-module", reason: "notifications turned off", outcome: "skipped" }] },
    ],
  });
})();
