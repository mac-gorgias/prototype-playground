/* Module: Configure assignment (v2) — follows the Notion module page (Consolidate channels, Story 4).
 * https://app.notion.com/p/4141ae2178f5808b884bf5f23b68ecd0
 * V1, simplified with Julien (2026-12-02): no multi-user routing and no prompt-to-edit assignment (no "how should
 * tickets be split", no follow-ups like how to spot VIP customers).
 * Order (Mac, 2026-12-02): invite teammates first, then propose the rule.
 * 1. Invite teammates: one artifact card (name, email, role; name and role required), like the copilot playground's
 *    invite card. Everyone invited joins "Default - all".
 * 2. Set up silently (Julien, 2026-12-02): SC1 the team "Default - all" with the account owner, SC2 the rule
 *    "Auto-assignment" (when a ticket is created, assign team Default - all), SC3 the Workflows › Ticket assignment
 *    settings on their defaults. Gaia then shows every inbox rule in one "Rules for your inbox" card (Mac, 2026-12-02):
 *    this rule, plus the rows of Configure assignment notification and Configure auto-closing (each module's `rules`).
 *    On by default: auto-assignment, notifications, spam auto-close; suggested (off): social auto-close.
 *    "View" opens the RulePanel; for auto-assignment it also shows the team and the editable assignment settings.
 * Win: Auto-assignment rule configured and auto-assign turned on. Payoff: First ticket assigned to a user.
 * Needs prototype components: InviteTeamArtifact (card), RuleGroupCard (card), RulePanel (panel).
 * Sets answers: invites ([{ name, email, role }]), teammates (invited emails, comma-separated), inviteCard (send | skip),
 *   inboxRulesCard, assignmentSettings, rule:<key> (on / off, unset → the rule's default). */
(function () {
  const TEAM = "Default - all";
  const CHANNEL_NAMES = { "connect-email": "email", "connect-social": "social", "install-chat": "chat" };
  const listNames = (names) => names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  const connected = (ctx) => Object.keys(CHANNEL_NAMES).filter((id) => ctx.isDone(id)).map((id) => CHANNEL_NAMES[id]);
  const invites = (ctx) => ctx.answers.invites || [];

  const ROLE_NAMES = { "observer-agent": "Observer", "lite-agent": "Lite", "basic-agent": "Basic", agent: "Lead", admin: "Admin" };
  const members = (ctx) => [{ name: "You", email: (ctx.answers.userEmail || "you@" + ctx.brand.domain).toLowerCase(), role: "Account owner" }]
    .concat(invites(ctx).map((r) => ({ name: r.name, email: r.email, role: ROLE_NAMES[r.role] || r.role })));
  const ruleOn = (ctx) => ctx.answers["rule:assignment"] !== false;
  // SC3 defaults (Workflows › Ticket assignment, Julien's screenshot): see DEFAULT_ASSIGNMENT_SETTINGS in the prototype.
  const settings = (ctx) => ctx.answers.assignmentSettings || GaiaKit.DEFAULT_ASSIGNMENT_SETTINGS;
  const openRule = (ctx) => ctx.openPanel("RulePanel", {
    title: "Auto-assignment",
    rule: { name: "Rule: Auto-assignment", when: "Ticket created", then: [{ action: "Assign team", value: TEAM }] },
    enabled: ruleOn(ctx), onToggle: (v) => ctx.set("rule:assignment", v),
    team: { name: TEAM, members: members(ctx) },
    settings: settings(ctx), onSave: (v) => ctx.set("assignmentSettings", v),
  });

  // "Rules for your inbox": this module's rule + the rules of the inbox modules that follow it, in one card
  // (Mac, 2026-12-02). Each module lists its own rows (`rules`); the ones not in the plan or not available are left out.
  const RULE_MODULES = ["configure-assignment", "configure-assignment-notification", "configure-auto-closing"];
  const allRules = (ctx) => RULE_MODULES
    .map((id) => GaiaKit.getModule(id))
    .filter((mod) => mod && mod.rules && ctx.plan.has(mod.id) && (!mod.available || mod.available(ctx)))
    .flatMap((mod) => mod.rules(ctx));
  const isOn = (ctx, r) => { const v = ctx.answers["rule:" + r.key]; return v === undefined ? !!r.defaultOn : v; };
  const anySuggested = (ctx) => allRules(ctx).some((r) => !r.defaultOn);

  GaiaKit.defineModule({
    id: "configure-assignment", version: 2,
    name: "Configure assignment",
    checklist: "Route new tickets",
    type: "configure",
    win: "Auto-assignment rule configured and auto-assign turned on",
    payoff: "First ticket assigned to a user",
    notion: "https://app.notion.com/p/4141ae2178f5808b884bf5f23b68ecd0",
    rules: (ctx) => [{
      key: "assignment", icon: "assign", title: "Auto-assignment", defaultOn: true,
      desc: "Assigns new tickets to the " + TEAM + " team, with default settings.",
      open: () => openRule(ctx),
    }],
    steps: [
      // Story 4: congratulate on the channels. Invite teammates first, then propose the rule (Mac, 2026-12-02),
      // so the rule can say who's on the team.
      { type: "ai", delay: 600, text: (ctx) => {
        const ch = connected(ctx);
        return (ch.length ? "Nice work! Your " + listNames(ch) + (ch.length > 1 ? " are" : " is") + " connected. " : "")
          + "Next, let's make sure new tickets reach the right people. Does anyone else on your team handle support? Invite them here.";
      } },

      // 1. Invite teammates
      {
        type: "card", id: "inviteCard", component: "InviteTeamArtifact", await: true, delay: 300,
        events: { onSend: "send", onSkip: "skip" }, devAnswer: "send",
        style: { marginTop: 4, marginBottom: 16 },
        props: (ctx) => ({
          emailPlaceholder: "jane@" + ctx.brand.domain,
          value: ctx.answers.invites,
          resolved: ctx.answers.inviteCard || false, // the outcome ("send" | "skip"), stored under the card id
          onChange: (rows) => { ctx.set("invites", rows); ctx.set("teammates", rows.map((r) => r.email).join(", ")); },
        }),
        on: {
          send: [
            { type: "user", text: "Send invitations" },
            // Dev jumps skip the card: invite one placeholder teammate.
            { type: "do", run: (ctx) => { if (!invites(ctx).length) { const r = [{ name: "Jordan Lee", email: "jordan@" + ctx.brand.domain, role: "basic-agent" }]; ctx.set("invites", r); ctx.set("teammates", r[0].email); } } },
            { type: "verify", ms: 900 },
            { type: "confirm", label: (ctx) => { const n = invites(ctx).length; return "Invited " + n + " teammate" + (n !== 1 ? "s" : ""); } },
            { type: "ai", delay: 300, text: (ctx) => (invites(ctx).length > 1 ? "Done. They'll get" : "Done. " + invites(ctx)[0].name.split(" ")[0] + " will get") + " an email to join your Gorgias account." },
          ],
          skip: [
            { type: "user", text: "Skip" },
            { type: "ai", delay: 300, text: "No problem, you can invite people anytime from Settings › Users." },
          ],
        },
      },

      // 2. All inbox rules in one card: on by default (assignment, notifications, spam) + suggested (social).
      { type: "verify", ms: 1100 },
      { type: "ai", text: (ctx) => "Here are the rules I've set up for your inbox. " + (invites(ctx).length
          ? "New tickets go to the team \"" + TEAM + "\", with you and " + listNames(invites(ctx).map((r) => r.name.split(" ")[0])) + ". "
          : "New tickets go to the team \"" + TEAM + "\", which is just you for now. ")
        + (anySuggested(ctx) ? "I've also suggested a few for social. Turn on the ones you want, or open any rule to change it." : "Open any rule to change it.") },
      {
        type: "card", id: "inboxRulesCard", component: "RuleGroupCard", await: true, delay: 300,
        events: { onDone: "done", onSkip: "skip" }, devAnswer: "done",
        style: { marginTop: 4, marginBottom: 16 },
        props: (ctx) => ({
          rows: allRules(ctx).map((r) => ({ ...r, on: isOn(ctx, r), suggested: !r.defaultOn, onToggle: (v) => ctx.set("rule:" + r.key, v), onView: r.open })),
          resolved: ctx.answers.inboxRulesCard || false,
        }),
        on: {
          done: [{ type: "user", text: "Looks good" }],
          // Skip for now: none of the rules are applied (each module then ends without a win), Gaia says where to find them.
          skip: [
            { type: "user", text: "Skip for now" },
            { type: "do", run: (ctx) => allRules(ctx).forEach((r) => ctx.set("rule:" + r.key, false)) },
            { type: "ai", delay: 300, text: "No problem, I won't turn these on. New tickets will wait in your inbox unassigned, and you can set up rules anytime in Settings › Rules." },
          ],
        },
      },
      // Auto-assignment switched off in the rules → no win.
      { type: "when", if: (ctx) => !ruleOn(ctx), then: [{ type: "panel" }, { type: "exit-module", reason: "auto-assignment turned off", outcome: "skipped" }] },
      { type: "panel" },
    ],
  });
})();
