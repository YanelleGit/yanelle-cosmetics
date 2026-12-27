// Everything the shop says about products, skin needs and step order lives here.
const CONCERNS = {
  everyday:    { label: "No concerns", tag: "All skin", help: "Comfortable most of the time" },
  sensitive:   { label: "Sensitive", tag: "Sensitive", help: "Stings, itches or feels tight" },
  acne:        { label: "Acne", tag: "Acne", help: "Pimples, blackheads or clogged pores" },
  redness:     { label: "Redness", tag: "Redness", help: "Often pink or flushed. If it never settles, see a doctor." },
  spots:       { label: "Dark spots", tag: "Dark spots", help: "Marks from old pimples or uneven colour" }
};

const PRODUCTS = {
  melt: { name: "Melt Off", kind: "Cleansing balm", size: "90 ml", type: "Cleanse", when: ["night"], good: ["everyday", "sensitive", "acne", "redness", "spots"],
    verb: "Melt", what: "Loosens makeup and water-resistant sunscreen. Most people don't need this step every night.",
    amount: "One small scoop", how: "Rub gently over a dry face, add water, then rinse.", wait: "No wait. Go straight to the wash.", often: "Optional. For nights you wore makeup or water-resistant sunscreen. Skip it if it breaks you out" },
  wash: { name: "Cloud Wash", kind: "Gel cleanser", size: "150 ml", type: "Cleanse", when: ["morning", "night"], good: ["everyday", "sensitive", "acne", "redness", "spots"],
    verb: "Wash", what: "A soft gel that cleans without leaving your face tight.",
    amount: "One pump", how: "Use your fingertips on wet skin, no scrubbing. Rinse with lukewarm water and pat dry.", wait: "Until your face is dry to the touch", often: "Morning and night, and after heavy sweating" },
  dew: { name: "Dew Drops", kind: "Hydrating serum", size: "30 ml", type: "Treat", when: ["morning", "night"], good: ["everyday", "sensitive"],
    verb: "Treat", what: "Hyaluronic acid and glycerin help skin hold on to water.",
    amount: "3 drops", how: "Press gently over your face with your palms.", wait: "About 1 minute", often: "Every day" },
  calm: { name: "Calm Drops", kind: "Oat and panthenol serum", size: "30 ml", type: "Treat", when: ["morning", "night"], good: ["sensitive", "redness"],
    verb: "Treat", what: "Oat and panthenol comfort skin that feels hot, tight or itchy. No added fragrance.",
    amount: "3 drops", how: "Press on gently. Don't rub.", wait: "About 1 minute", often: "Every day" },
  bal: { name: "Balance Drops", kind: "Niacinamide 5% serum", size: "30 ml", type: "Treat", when: ["morning"], good: ["acne", "redness", "spots"],
    verb: "Treat", what: "Niacinamide may help with extra oil and marks left by old pimples.",
    amount: "3 drops", how: "Smooth over your whole face.", wait: "About 1 minute", often: "Every morning" },
  clear: { name: "Clear Drops", kind: "Salicylic acid 2% serum", size: "30 ml", type: "Treat", when: ["night"], good: ["acne"],
    verb: "Treat", what: "Salicylic acid gets into pores and helps unclog them.",
    amount: "2 to 3 drops", how: "Spread a thin layer where you break out. Avoid eyes, lips and broken skin.", wait: "About 2 minutes", often: "Start with 2 or 3 nights a week",
    care: "Stop if it burns. Don't use it if you're allergic to aspirin or salicylic acid. Pregnant? Ask your doctor first." },
  even: { name: "Even Drops", kind: "Azelaic acid 10% serum", size: "30 ml", type: "Treat", when: ["night"], good: ["redness", "spots", "acne"],
    verb: "Treat", what: "Azelaic acid helps with redness, dark marks and breakouts.",
    amount: "3 drops", how: "Smooth a thin layer over your whole face.", wait: "About 2 minutes", often: "Start with 2 or 3 nights a week",
    care: "Stop if it burns, and see a doctor if your skin changes colour. Pregnant? Ask your doctor first." },
  glow: { name: "Glow Drops", kind: "Vitamin C 10% serum", size: "30 ml", type: "Treat", when: ["morning"], good: ["spots"],
    verb: "Treat", what: "Vitamin C can help fade dark spots over time.",
    amount: "3 drops", how: "Smooth over your face and neck.", wait: "About 1 minute", often: "Start every other morning",
    care: "Always finish with sunscreen. For dark spots, a tinted one with iron oxide protects best." },
  cream: { name: "Hug Cream", kind: "Ceramide moisturiser", size: "50 ml", type: "Moisturise", when: ["morning", "night"], good: ["everyday", "sensitive", "acne", "redness", "spots"],
    verb: "Moisturise", what: "Ceramides help your skin hold on to water.",
    amount: "Two pea-sized dots", how: "Warm between your fingers, then smooth over face and neck.", wait: "About 2 minutes", often: "Morning and night" },
  spf: { name: "Sunny SPF 50", kind: "Mineral sunscreen", size: "50 ml", type: "Protect", when: ["morning"], good: ["everyday", "sensitive", "acne", "redness", "spots"],
    verb: "Protect", what: "Shields your skin from sun. If you only do one step, do this one.",
    amount: "Two full finger lengths for your face", how: "Cover your face, then use more for your ears and neck.", wait: "15 minutes before going outside", often: "Every morning. Outdoors, again every 2 hours and after swimming or sweating" }
};

// The one product that changes with your skin.
const TREAT = {
  morning: { everyday: "dew", sensitive: "calm", acne: "bal", redness: "calm", spots: "glow" },
  night:   { everyday: "dew", sensitive: "calm", acne: "clear", redness: "even", spots: "even" }
};
const routine = (time, skin) => time === "morning"
  ? ["wash", TREAT.morning[skin], "cream", "spf"]
  : ["melt", "wash", TREAT.night[skin], "cream"];

/* Each answer gives points to a skin need; the highest one wins. */
const QUIZ = [
  ["How does your face feel an hour after washing?", [["Comfortable", {}], ["Tight or itchy", { sensitive: 2 }], ["Oily", { acne: 1 }], ["Warm or flushed", { redness: 2 }]]],
  ["What do you notice most in the mirror?", [["Nothing much", {}], ["Pimples or blackheads", { acne: 3 }], ["Pink or red cheeks", { redness: 2 }], ["Dark marks or patches", { spots: 3 }]]],
  ["What happens when you try a new product?", [["Usually nothing", {}], ["It stings or itches", { sensitive: 2 }], ["I break out", { acne: 1 }], ["I go pink", { redness: 1 }]]]
];
