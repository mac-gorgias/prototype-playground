/* Modular onboarding root story (v2): signup → intro → welcome → store → goal question → the chosen use case,
 * planned from modules → best next action.
 *
 * v2: the store comes before the goal question. AI Agent only works with Shopify, so Gaia asks which platform
 * the merchant is on (and connects Shopify) first (review, 2026-12-01). On a connected Shopify store the goal
 * question shows every use case. Otherwise the Shopify-only use cases drop out; with one use case left, Gaia skips
 * the goal question and goes straight into it.
 * The store module runs with the kit's `module` step: use-case plans skip it afterwards, and the grouped checklist
 * still ticks "Connect your store".
 *
 *   GaiaStories.modularOnboarding({ useCases: ["automate-support", "consolidate-channels"], title, scenarios,
 *                                   shopifyOnly: ["automate-support"] })
 *   GaiaStories["modular-onboarding"]  → milestone 1 default (the two live use cases)
 *
 * Same API as stories/modular-onboarding.js (v1): load one or the other, pinned by filename.
 * Load after the kit, a brand, the module files (connect-ecommerce-platform included) and the use-case files. */
(function () {
  const K = window.GaiaKit;
  const DEFAULT_SCENARIOS = [
    { key: "new", title: "New trial account" },
    { key: "shopify", title: "Shopify already connected", done: ["connect-ecommerce-platform"], answers: { platform: "shopify", platformText: "Shopify" } },
    { key: "email", title: "Email already connected", done: ["connect-email"], answers: { inbox: "gmail", inboxText: "Gmail" } },
  ];
  const onShopify = (ctx) => ctx.answers.platform === "shopify" && ctx.isDone("connect-ecommerce-platform");

  function modularOnboarding({ useCases, title, scenarios, goalTitle, devAnswer, shopifyOnly } = {}) {
    const ids = useCases && useCases.length ? useCases : ["automate-support", "consolidate-channels"];
    const needsShopify = shopifyOnly || ["automate-support"];
    const open = ids.filter((id) => !needsShopify.includes(id));
    const goal = (list) => K.goalQuestion(list, {
      delay: 800,
      devAnswer: list.includes(devAnswer) ? devAnswer : list[list.length - 1],
      ...(goalTitle ? { title: goalTitle } : {}),
    });
    // Not on Shopify: one use case left → straight into it; several → the goal question without the Shopify-only ones.
    const withoutShopify = open.length === 1 ? [{ type: "usecase", id: open[0] }] : open.length ? [goal(open)] : [goal(ids)];
    return {
      id: "modular-onboarding",
      title: title || "Gaia onboarding — modular",
      steps: [
        { chapter: "signup", title: "Signup" },
        { type: "screen", screen: "signup" },
        { chapter: "intro", title: "Intro" },
        { type: "screen", screen: "intro" },
        { chapter: "welcome", title: "Welcome" },
        { type: "ai", delay: 500, speed: 10, text: "I'm Gaia, your Gorgias AI assistant, and I will work alongside you to learn about {{brand.name}}' shoppers, priorities, and challenges." },
        { type: "ai", delay: 900, speed: 10, text: "By the end of this conversation, {{brand.name}} will be set up and ready for customers." },
        { chapter: "store", title: "Store" },
        { type: "module", id: "connect-ecommerce-platform" },
        { chapter: "goal", title: "Goal question" },
        // Shopify branch first, so dev jumps into any use case still go through the goal question.
        { type: "when", if: onShopify, then: [goal(ids)], else: withoutShopify },
      ],
      scenarios: scenarios || DEFAULT_SCENARIOS,
      home: {},
    };
  }

  window.GaiaStories = window.GaiaStories || {};
  window.GaiaStories.modularOnboarding = modularOnboarding;
  window.GaiaStories["modular-onboarding"] = modularOnboarding({ title: "Gaia onboarding — modular (M1)" });
})();
