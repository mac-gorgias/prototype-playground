/* Module: Inbox tour (v2) — follows the Notion module page (Consolidate channels, Story 5). Educate, sidebar mode.
 * https://app.notion.com/p/4141ae2178f5808b86c1f9f82b1a98f3
 * 1. Check history (the planner drops it when already done). 2. Tour (use_case = consolidate_channel):
 *    welcome → views → default "assigned to you" view → views created for the connected channels.
 * Each concept is highlighted in the product (placeholder). Skippable at any point → win = false, and the ticket tour
 * is skipped too.
 * Transition: the inbox opens on a skeleton loader ("Getting your inbox ready…") for ~2s before the tour starts.
 * Win: Tour finished. */
(function () {
  const listNames = (names) => names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  const channelViews = (ctx) => (ctx.answers.views || []).filter((v) => v !== "Auto-closed social");
  // Skips the ticket tour too (Mac, 2026-12-03): tourSkipped tells Ticket tour to end right away.
  const SKIP = { key: "skip", title: "Skip the tour", then: [
    { type: "set", values: { tourSkipped: true } },
    { type: "ai", delay: 300, text: "No problem. Your inbox is ready whenever you are." },
    { type: "exit-module", reason: "tour skipped" },
  ] };

  GaiaKit.defineModule({
    id: "inbox-tour", version: 2,
    name: "Inbox tour",
    checklist: "Tour your inbox",
    type: "educate",
    ui: "sidebar",
    // Opens on a skeleton of the inbox while Gaia finishes setting it up (Mac, 2026-12-02), then the inbox.
    surface: { title: "Inbox", note: "The Gorgias inbox: views on the left, the ticket list in the middle.", loading: "Getting your inbox ready…" },
    win: "Tour finished",
    payoff: null,
    notion: "https://app.notion.com/p/4141ae2178f5808b86c1f9f82b1a98f3",
    steps: [
      { type: "wait", ms: 2200 },
      { type: "surface", surface: { loading: null } },
      { type: "ai", delay: 600, text: "Welcome to your inbox, where you manage all your customer conversations." },
      { type: "surface", highlight: "Views" },
      { type: "ai", delay: 500, text: "Views organize the tickets in your inbox based on criteria you set." },
      { type: "choice", id: "inboxTour1", freeform: false, title: "Ready for the next part?", options: [{ key: "next", title: "Next" }, SKIP] },

      { type: "surface", highlight: "Assigned to me" },
      { type: "ai", delay: 300, text: "For example, the default view shows the tickets assigned to you." },
      { type: "when", if: (ctx) => channelViews(ctx).length > 0, then: [
        { type: "surface", highlight: "Channel views" },
        { type: "ai", delay: 500, text: (ctx) => "We've already created views for the channels you just connected: " + listNames(channelViews(ctx)) + "." },
      ] },
      { type: "choice", id: "inboxTour2", freeform: false, title: "Want to see what's inside a ticket?", options: [{ key: "next", title: "Show me a ticket" }, SKIP] },
    ],
  });
})();
