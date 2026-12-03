# Modules and use cases (modular onboarding)

Mirrors the Notion doc *Make onboarding modular*: **use case → module → step → Gaia tool**.
The planner builds each merchant's path from the goal they pick.

```
gaia-kit/modules/<id>.v<N>.js     one module per file, versioned by filename (never edit a published version — add v2)
gaia-kit/use-cases/<id>.v<N>.js   ordered module lists + intro + clarifying questions (versioned like modules)
gaia-kit/stories/modular-onboarding.js   signup → intro → welcome → goal question (v1)
gaia-kit/stories/modular-onboarding.v2.js   signup → intro → welcome → store → goal question (both M1 prototypes)
prototypes/gaia-modular-onboarding-automate-support/   milestone 1 prototype (Automate support; Consolidate channels stubbed)
prototypes/gaia-modular-onboarding-consolidate-channels/   milestone 1 prototype (Consolidate channels v2 modules; Automate support stubbed)
```

## Module

```js
GaiaKit.defineModule({
  id: "install-chat", version: 1,
  name: "Install chat",                      // verb-led (Notion naming rule)
  checklist: "Install chat on your website", // floating-checklist label (defaults to name)
  type: "configure",                         // or "educate"
  ui: "sidebar",                             // "full" (default) or "sidebar" — Gaia docks right, product placeholder in the middle
  surface: { title: "Chat settings", note: "…" },  // what the placeholder shows in sidebar mode
  win: "Chat installed on production",        // logged when the module's steps finish (or at an explicit { type: "win" })
  payoff: "First real conversation received",// documented only — measured after onboarding
  requires: ["connect-ecommerce-platform"],  // hard requirements: the planner adds them first if not done
  unlocks: ["configure-ai-agent-support"],   // feeds the best next action
  available: (ctx) => …,                     // checked when the module starts; false → lockedSteps, no win
  lockedSteps: [ … ],
  offerable: (ctx) => …,                     // may the next-action rule offer it? (default: available)
  offer: { line, title, yes, no, intro },    // copy when offered as the best next action
  silent: true, duration: 7600,              // silent modules: no steps, run in the background
  notion: "https://app.notion.com/p/…",
  steps: [ … ],                              // normal story steps (see step-types.md)
});
```

Module-only steps:

| Step | Meaning |
|---|---|
| `{ type: "win" }` | Log the win now (use before an `end` that would stop the story) |
| `{ type: "exit-module", reason }` | Leave the module without a win (e.g. "I'll do it later") |
| `{ type: "await", module: "generate-tone-of-voice", replay, timeout, fallback }` | Wait for a silent module at the point of use; shows the rotating-sources row while it runs. `replay: true` plays one pass of the sources even if the module already finished |
| `{ type: "ui", mode: "sidebar" \| "full", surface }` | Switch layout mid-module |
| `{ type: "surface", highlight: "Reply box" }` | Highlight part of the product placeholder (tours) |

Inside a module, copy can adapt to the use case: `ctx.plan.has("configure-ai-agent-support")`.
Other context: `ctx.isDone(id)`, `ctx.module`, `ctx.plan.useCase`.

## Use case

```js
GaiaKit.defineUseCase({
  id: "consolidate-channels",
  title: "Consolidate channels",                 // an outcome, never a module name
  pitch: "Bring email, social and chat into one inbox.",   // goal-question option description
  ask: [ /* clarifying questions that fill parameters, e.g. a multi "channels" */ ],
  modules: [
    { module: "connect-email", when: (ctx) => ctx.answers.channels.includes("email") },
    "configure-assignment",
  ],
  intro: (ctx, modules) => "Here's the plan…",   // then a PlanCard (dev menu toggles card / line only)
  complete: [ /* steps after the last module */ ],
  checklist: [ { key: "channels", label: "Connect your channels", modules: ["connect-email", "install-chat"] } ],
    // optional: group modules into phases for the floating checklist (ticks when all its planned modules end)
  stickySidebar: true,  // optional: once Gaia docks to the sidebar it stays there (no full ↔ sidebar jumps)
  next: [ /* optional: override the best next action */ ],
});
```

In sidebar mode the product area shows a left nav (Inbox views + the views in `answers.views`), and the
onboarding checklist is nested in it instead of floating over the content.

## The planner (deterministic)

1. Keep modules whose `when` is true (dev jumps force-include their target).
2. Add each module's `requires` before it; drop modules already done on the account, and modules that ran before
   the plan with the `module` step (won or not; the grouped checklist still counts them).
3. Silent modules leave the sequence and start in the background as soon as their requirements are done.
4. Run the intro, plan card, each module (start → steps → win), `complete`, then the **best next action**:
   the use case's `next` → the first module unlocked by what was done
   (not already attempted, still offerable) → otherwise Home.

## Store before the goal question (root story v2)

AI Agent only works with Shopify, so the v2 root story runs Connect ecommerce platform (platform question + connect
card) before the goal question with `{ type: "module", id: "connect-ecommerce-platform" }`. On a connected Shopify
store the goal question shows every use case. Otherwise the Shopify-only use cases (`shopifyOnly`, default
`["automate-support"]`) drop out, and with one use case left Gaia skips the goal question and enters it. Modules can
tell they're running before the goal with `!ctx.answers.useCase`. Only Shopify has a connect card; other platforms
exit "n/a" for now (one-click connect for them is still to confirm).

## Dev menu

- Jump to any use case or `use-case/module` (e.g. `consolidate-channels/install-chat`); `?chapter=` works too.
- **Account state** scenarios (story `scenarios`): e.g. "Shopify already connected" drops that module from plans. `?scenario=shopify`.
- **Plan display** toggle (card vs line) — the doc's open question "whole plan upfront or next module only".
- **Module events** panel: plan, start, win, exit, locked, silent start, fallback, next action.
