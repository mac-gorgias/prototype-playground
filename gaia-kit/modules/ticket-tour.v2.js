/* Module: Ticket tour (v2) — follows the Notion module page (Consolidate channels, Story 5). Educate, sidebar mode.
 * https://app.notion.com/p/4161ae2178f5802d99eaf60516b5334c
 * 1. Check history (the planner drops it when already done). 2. Tour (use_case = consolidate_channel):
 *    open the sample ticket → how to reply → the ticket sidebar. No store connected: explain that orders show
 *    there and offer to connect it (inline Shopify connection until module-in-module runs are supported).
 * Skippable at any point → win = false. Skipped from the inbox tour → ends right away (no win). Win: Tour finished. */
(function () {
  const hasStore = (ctx) => ctx.isDone("connect-ecommerce-platform");
  const canConnectStore = (ctx) => !ctx.answers.platform || ctx.answers.platform === "shopify";
  const SKIP = { key: "skip", title: "Skip the tour", then: [
    { type: "ai", delay: 300, text: "No problem. You can reply to tickets right from your inbox." },
    { type: "exit-module", reason: "tour skipped" },
  ] };

  GaiaKit.defineModule({
    id: "ticket-tour", version: 2,
    name: "Ticket tour",
    checklist: "Tour a ticket",
    type: "educate",
    ui: "sidebar",
    surface: { title: "Ticket", note: "A sample customer ticket: the conversation, the reply box and the customer sidebar." },
    win: "Tour finished",
    payoff: null,
    notion: "https://app.notion.com/p/4161ae2178f5802d99eaf60516b5334c",
    steps: [
      // "Skip the tour" in the inbox tour skips this one too (no win, shown as skipped).
      { type: "when", if: (ctx) => !!ctx.answers.tourSkipped, then: [{ type: "exit-module", reason: "tour skipped in the inbox tour" }] },
      { type: "surface", surface: (ctx) => ({ note: "A sample ticket from a " + ctx.brand.name + " customer: the conversation, the reply box and the customer sidebar." }), highlight: "Conversation" },
      { type: "ai", delay: 600, text: "Here's a sample ticket. The whole conversation stays in one thread, whichever channel the customer wrote from." },
      { type: "surface", highlight: "Reply box" },
      { type: "ai", delay: 500, text: "Reply at the bottom. Your answer goes back on the same channel, and you can switch to an internal note to talk to your team without the customer seeing it." },
      { type: "choice", id: "ticketTour1", freeform: false, title: "Ready for the next part?", options: [{ key: "next", title: "Next" }, SKIP] },

      { type: "surface", highlight: "Customer sidebar" },
      { type: "ai", delay: 300, text: (ctx) => hasStore(ctx)
        ? "On the right is everything about the customer: contact details, past conversations and their " + (ctx.answers.platformText || "store") + " orders, so you can answer without switching tabs."
        : "On the right is everything about the customer: contact details and past conversations." },
      // Only offer the store when it's one Gaia can connect: a merchant on WooCommerce etc. can't do it here,
      // so they never see the offer (Mac, 2026-11-30).
      { type: "when", if: (ctx) => !hasStore(ctx) && canConnectStore(ctx), then: [
        { type: "ai", delay: 500, text: "Once your store is connected, their orders show up here too, so you can answer order questions without switching tabs." },
        {
          type: "choice", id: "ticketTourStore", freeform: false, title: "Want to connect your store now?",
          options: [
            { key: "yes", title: "Yes, connect Shopify", then: [
              {
                type: "connect", pill: "Ecommerce", icon: "shopify",
                heading: "Connect your Shopify store",
                body: "Connect Shopify so orders show up next to every ticket.",
                connectLabel: "Connect Shopify",
                url: "https://apps.shopify.com/helpdesk?st_source=autocomplete&surface_detail=autocomplete_apps",
                connectedLabel: "Connected to Shopify",
              },
              { type: "set", values: { platform: "shopify", platformText: "Shopify" } },
              { type: "ai", delay: 300, text: "Done. Orders now show up next to each ticket." },
            ] },
            { key: "later", title: "Not now" },
          ],
        },
      ] },
      { type: "choice", id: "ticketTourDone", freeform: false, title: "Got it?", options: [{ key: "done", title: "Got it" }] },
    ],
  });
})();
