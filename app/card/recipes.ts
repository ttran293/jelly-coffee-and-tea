export type CardRecipe = {
  id: string;
  number: string;
  title: string;
  meta: string;
  ingredients: string[];
  steps: string[][];
  note: string;
};

// Short card-sized versions of the recipes shown in the notebook above.
export const CARD_RECIPES: CardRecipe[] = [
  {
    id: "basic-matcha-latte",
    number: "01",
    title: "Go-to basic matcha latte",
    meta: "5–10 MIN · 1 GLASS",
    ingredients: ["3 g matcha", "30 g water at 175°F", "90–100 ml milk of choice", "1 tsp syrup (optional)", "Ice (optional)"],
    steps: [
      ["Sift matcha; whisk with", "hot water until frothy."],
      ["Add ice + syrup to", "a glass, then milk."],
      ["Pour matcha over milk;", "stir before drinking."],
    ],
    note: "MATCHA : WATER : MILK = 1 : 10 : 30.",
  },
  {
    id: "lemon-tea-batch", number: "02", title: "Lemon tea (batch)", meta: "ABOUT 1 L",
    ingredients: ["850 g brewed tea", "270 g lemon syrup", "Ice"],
    steps: [["Brew tea or use", "Ito En bottled tea."], ["Mix in lemon syrup.", "Chill well."], ["Serve over ice;", "adjust syrup to taste."]],
    note: "BLACK TEA MAY NEED MORE SYRUP.",
  },
  {
    id: "lemon-matcha", number: "03", title: "Lemon matcha", meta: "1 GLASS",
    ingredients: ["35–40 g lemon syrup", "80 g water", "3 g matcha", "60 g warm water", "Ice"],
    steps: [["Whisk matcha with", "60 g warm water."], ["Mix lemon syrup +", "80 g water in glass."], ["Add ice; pour matcha", "over. Stir to drink."]],
    note: "USE THE LEMON SYRUP RECIPE.",
  },
  {
    id: "salted-maple-matcha-latte", number: "04", title: "Salted maple matcha", meta: "1 LATTE",
    ingredients: ["3 g matcha + 30 g water", "2–3 tsp maple syrup", "90–100 g milk + ice", "4 tbsp heavy cream", "3 tbsp milk + 2 tsp maple", "1/4 tsp sea salt"],
    steps: [["Froth cream, milk,", "maple + sea salt."], ["Whisk matcha with", "170°F water + maple."], ["Layer milk + matcha;", "top with 20–30 g cream."]],
    note: "FROTH TOPPING UNTIL CREAMY.",
  },
  {
    id: "salted-cheese-cocoa", number: "05", title: "Salted cheese cocoa", meta: "1 GLASS",
    ingredients: ["7 g cocoa powder", "50 ml hot water", "80 ml unsweetened milk", "20 ml condensed milk", "Salt to taste", "30 g cheese foam v1.0"],
    steps: [["Whisk cocoa with hot", "water until smooth."], ["Stir in both milks;", "add salt to taste."], ["Top with 30 g salted", "cheese foam v1.0."]],
    note: "USE CHEESE FOAM V1.0.",
  },
  {
    id: "salted-cheese-foam",
    number: "06",
    title: "Salted cheese foam",
    meta: "15 MIN · 3 SERVINGS",
    ingredients: ["2 oz cream cheese", "2/3 cup heavy cream", "2 tbsp cream (for cheese)", "3 tbsp sugar, divided", "1 tsp salt + 1/2 tsp vanilla", "About 1/4 cup milk"],
    steps: [
      ["Whisk cheese, 2 tbsp", "cream + 1 tbsp sugar."],
      ["Whip remaining cream", "with sugar, salt + vanilla."],
      ["Fold mixtures together;", "thin with milk to pour."],
    ],
    note: "STOP AT SOFT PEAKS.",
  },
  {
    id: "brown-sugar-syrup",
    number: "07",
    title: "Brown sugar syrup",
    meta: "10 MIN · 150 ML",
    ingredients: ["100 g dark brown sugar", "100 ml water", "Pinch of salt (optional)"],
    steps: [
      ["Warm sugar + water on", "medium-low; stir to melt."],
      ["Bubble gently for", "1–2 minutes; add salt."],
      ["Cool before adding", "10–15 ml to iced drinks."],
    ],
    note: "ADD 10–15 ML TO AN ICED DRINK.",
  },
  {
    id: "vanilla-cold-foam",
    number: "08",
    title: "Vanilla cold foam",
    meta: "5 MIN · 2 DRINKS",
    ingredients: ["60 ml cold heavy cream", "30 ml cold milk", "10 ml vanilla syrup", "A tiny pinch of salt"],
    steps: [
      ["Combine everything", "in a tall cup."],
      ["Froth for 15–25 sec", "until still pourable."],
      ["Pour over two iced", "drinks right away."],
    ],
    note: "DON'T WHIP IT STIFF.",
  },
  {
    id: "lemon-syrup", number: "09", title: "Lemon syrup", meta: "~500 ML",
    ingredients: ["800 g lemons", "~192 g lemon peel", "400 g brown sugar", "Pinch of salt", "~200 ml lemon juice"],
    steps: [["Peel lemons; massage", "peel with sugar + salt."], ["Steep 3–4 hr; juice", "lemons and chill juice."], ["Simmer peels 10 min;", "remove, cool to 70–80°C."], ["Add juice; simmer", "10 min, skim + chill."]],
    note: "AVOID WHITE PITH; REFRIGERATE.",
  },
  {
    id: "salted-maple-cream-top", number: "10", title: "Salted maple cream", meta: "TOPPING",
    ingredients: ["4 tbsp heavy cream", "1/4 tsp sea salt", "3 tbsp milk", "2 tsp maple syrup"],
    steps: [["Combine cream, salt,", "milk + maple syrup."], ["Froth until cream-", "textured and pourable."], ["Top a maple matcha", "latte to taste."]],
    note: "USE 20–30 G ON A LATTE.",
  },
  {
    id: "salted-cheese-foam-v1", number: "11", title: "Cheese foam v1.0", meta: "15 MIN · 3 SERVINGS",
    ingredients: ["2 oz cream cheese", "1 Laughing Cow cheese", "2/3 cup heavy cream", "2 tbsp cream + 3 tbsp sugar", "1 tsp salt + 1/2 tsp vanilla", "~1/4 cup milk"],
    steps: [["Whisk cheeses, 2 tbsp", "cream + 1 tbsp sugar."], ["Whip remaining cream,", "sugar, salt + vanilla."], ["Fold together; thin", "with milk to pour."]],
    note: "STOP AT SOFT PEAKS.",
  },
  {
    id: "osmanthus-syrup", number: "12", title: "Osmanthus syrup", meta: "25–35 MIN + COOL",
    ingredients: ["7 g dried osmanthus", "200 ml water", "200 g rock sugar", "1/2 tangerine, juiced", "Tangerine peel strips"],
    steps: [["Rinse flowers; simmer", "in water 10–15 min."], ["Strain; reserve flowers.", "Swirl in rock sugar."], ["Add tangerine; simmer", "15–20 min, then cool."], ["Stir flowers back in;", "refrigerate in a jar."]],
    note: "SYRUP THICKENS AS IT COOLS.",
  },
];
