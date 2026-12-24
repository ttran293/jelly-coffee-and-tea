export type Recipe = {
  id: string; number: string; name: string; kind: "Tea" | "Coffee" | "Cocoa" | "Topping" | "Appetizer" | "Sauce" | "Food" | "Cocktail" | "Mocktail"; typeLabel?: string; folder?: string;
  description: string; image?: string; time: string; yield: string; lastMade?: string; tag?: string;
  ingredients: string[]; ingredientGroups?: { title: string; items: string[] }[];
  method: string[]; note?: string; variations?: string[];
};

export const drinks: Recipe[] = [
  {
    id: "basic-matcha-latte", number: "01", name: "Go-to Basic Matcha Latte", kind: "Tea", typeLabel: "Matcha",
    description: "Matcha, milk, syrup if wanted.",
    time: "5–10 min", yield: "1 glass", lastMade: "September 7, 2026",
    ingredients: [],
    ingredientGroups: [
      { title: "Matcha (ratio 1:10:30)", items: ["3 g matcha", "30 g water at 175°F", "90–100 ml milk of choice"] },
      { title: "To assemble", items: ["Ice (optional)", "1 tsp syrup of choice"] },
    ],
    method: [
      "Whisk the matcha: Sift matcha into a bowl or mug, add hot water, and whisk until smooth and frothy.",
      "Build the drink: Fill a glass with ice. Add syrup if using, then add milk.",
      "Add matcha: Pour the matcha over the milk.",
      "Serve: Stir before drinking (or sip layered).",
    ],
    variations: [
      "For a stronger matcha flavor, increase matcha or use less milk.",
      "Ratio 1:10:30 means 1 g matcha, 10 ml water, 30 ml milk. Multiply as needed.",
    ],
  },
  {
    id: "lemon-tea-batch", number: "02", name: "Lemon tea (batch)", kind: "Tea",
    description: "Brewed tea and lemon syrup, chilled for a party.",
    time: "Not specified", yield: "about 1 L",
    ingredients: ["850 g brewed black, oolong, or jasmine green tea", "270 g lemon syrup (see Lemon syrup)", "Ice cubes"],
    method: ["Brew the tea, or use Ito En bottled tea.", "Mix 270 g lemon syrup into the tea.", "Chill and serve over ice."],
    variations: ["Adjust syrup to taste and to the tea used. Black tea may need more syrup.", "For one cup, use 30 g lemon syrup, 120 g tea, and 1 lemon slice."],
  },
  {
    id: "lemon-matcha", number: "03", name: "Lemon matcha", kind: "Tea", typeLabel: "Matcha",
    description: "Lemon syrup beneath a layer of matcha.",
    time: "Not specified", yield: "1 glass",
    ingredients: ["35–40 g lemon syrup (see Lemon syrup)", "80 g water", "3 g matcha powder", "60 g warm water", "Ice cubes"],
    method: ["Whisk matcha with 60 g warm water until smooth and frothy.", "In a serving glass, stir the lemon syrup with 80 g water.", "Fill with ice, then slowly pour matcha over the ice. Stir well before drinking."],
  },
  {
    id: "salted-maple-matcha-latte", number: "04", name: "Salted maple cream top matcha latte", kind: "Tea", typeLabel: "Matcha",
    description: "Maple matcha latte finished with salted maple cream.",
    time: "Not specified", yield: "1 latte",
    ingredientGroups: [
      { title: "Salted maple cream top", items: ["4 tbsp heavy whipping cream", "1/4 tsp sea salt", "3 tbsp milk", "2 tsp maple syrup"] },
      { title: "Matcha latte", items: ["3 g matcha", "30 g water at 170°F", "2–3 tsp maple syrup (use 2 tsp when whisking)", "90–100 g milk", "Ice (optional)"] },
    ],
    ingredients: [],
    method: ["Combine the cream, sea salt, milk, and maple syrup. Froth until cream-textured and set aside.", "Sift matcha into a bowl or mug. Add 170°F water and 2 tsp maple syrup; whisk until smooth and frothy.", "Fill a glass with ice and add the milk.", "Pour the matcha over the milk.", "Spoon 20–30 g salted maple cream top over the latte and serve."],
    note: "The topping also has its own recipe; adjust the amount to taste.",
  },
  {
    id: "salted-cheese-cocoa", number: "05", name: "Salted cheese cocoa", kind: "Cocoa",
    description: "Cocoa and condensed milk topped with salted cheese foam v1.0.",
    time: "Not specified", yield: "1 glass",
    ingredients: ["80 ml unsweetened milk", "20 ml condensed milk (about 1 tbsp)", "7 g cocoa powder", "50 ml hot water", "Salt, to taste", "30 g salted cheese foam v1.0 (see topping recipe)"],
    method: ["Whisk cocoa powder with hot water until smooth.", "Stir in the unsweetened milk and condensed milk.", "Add a pinch of salt and adjust to taste.", "Top with 30 g salted cheese foam v1.0."],
  },
];

export const toppings: Recipe[] = [
  {
    id: "salted-cheese-foam", number: "01", name: "Salted cheese foam", kind: "Topping", folder: "topping",
    description: "Cream cheese, whipped cream, a little salt.",
    time: "15 min", yield: "3 servings", tag: "Quick",
    ingredientGroups: [
      { title: "Cream cheese part", items: ["2 oz (4 tbsp) cream cheese, softened", "2 tbsp heavy cream", "1 tbsp sugar"] },
      { title: "Heavy cream part", items: ["2/3 cup heavy cream", "2 tbsp sugar", "1 tsp sea salt", "1/2 tsp vanilla"] },
    ],
    ingredients: ["About 1/4 cup milk (plus 1–2 tbsp as needed)"],
    method: [
      "Whisk the softened cream cheese, 2 tbsp heavy cream, and 1 tbsp sugar until very smooth.",
      "In another bowl, whisk 2/3 cup heavy cream with 2 tbsp sugar, salt, and vanilla until soft and airy (soft peaks).",
      "Fold the cream cheese mixture into the softly whipped cream.",
      "Add about 1/4 cup milk, and a little more as needed, until the foam pours off a spoon.",
    ],
    variations: [
      "Add 1 tbsp cream cheese if desired.",
      "Don't overmix the foam. It should pour off a spoon.",
    ],
  },
  {
    id: "brown-sugar-syrup", number: "02", name: "Brown sugar syrup", kind: "Topping", folder: "topping",
    description: "A quick caramel-like sweetener for tea and coffee.",
    time: "10 min + cooling", yield: "about 150 ml", tag: "Make ahead",
    ingredients: ["100 g dark brown sugar", "100 ml water", "A tiny pinch of salt (optional)"],
    method: [
      "Add the brown sugar and water to a small saucepan. Warm over medium-low heat, stirring until the sugar dissolves.",
      "Let it bubble gently for 1–2 minutes, then take it off the heat and stir in the salt if using.",
      "Cool completely before adding to an iced drink. Start with 10–15 ml per glass and adjust to taste.",
    ],
    note: "Add 10–15 ml to an iced drink and adjust to taste.",
  },
  {
    id: "vanilla-cold-foam", number: "03", name: "Vanilla cold foam", kind: "Topping", folder: "topping",
    description: "Soft vanilla foam that pours over iced drinks.",
    time: "5 min", yield: "2 drinks", tag: "Quick",
    ingredients: ["60 ml cold heavy cream", "30 ml cold milk", "10 ml vanilla syrup", "A tiny pinch of salt"],
    method: [
      "Combine the cold cream, milk, vanilla syrup, and salt in a tall cup or small frothing pitcher.",
      "Froth with a handheld frother for 15–25 seconds, just until thickened but still pourable.",
      "Spoon or pour over two iced drinks right away.",
    ],
    note: "Stop before it becomes whipped cream; it should settle gently on the drink.",
  },
  {
    id: "lemon-syrup", number: "04", name: "Lemon syrup", kind: "Topping", folder: "topping",
    description: "Brown sugar, lemon peel, and fresh lemon juice.",
    time: "3–4 hr steep + 25–35 min cook", yield: "about 500 ml", tag: "Make ahead",
    ingredients: ["800 g lemons", "About 192 g lemon peel, from the lemons", "400 g brown sugar", "A pinch of salt"],
    method: ["Rub lemons with salt to remove wax and dirt. Rinse and pat dry.", "Peel the lemons, aiming for about 192 g yellow peel. Avoid the white pith.", "Massage brown sugar and a pinch of salt into the peels. Marinate for 3–4 hours.", "Juice the peeled lemons (about 200 ml juice) and refrigerate the juice.", "Transfer peels and extracted syrup to a pot. Simmer gently over low heat for about 10 minutes, then remove the peels.", "Let the syrup cool slightly to 70–80°C (158–176°F). Stir in the reserved lemon juice and simmer on low for about 10 minutes, skimming bubbles from the top.", "Cool completely, transfer to an airtight container, and refrigerate."],
    variations: ["Add 80 g honey for a more honeyed flavor.", "Use in lemon tea or lemon matcha."],
  },
  {
    id: "salted-maple-cream-top", number: "05", name: "Salted maple cream top", kind: "Topping", folder: "topping",
    description: "A pourable maple cream topping for matcha.",
    time: "Not specified", yield: "Not specified",
    ingredients: ["4 tbsp heavy whipping cream", "1/4 tsp sea salt", "3 tbsp milk", "2 tsp maple syrup"],
    method: ["Combine the heavy whipping cream, sea salt, milk, and maple syrup.", "Froth until cream-textured."],
    note: "Use as a topping for salted maple cream top matcha latte.",
  },
  {
    id: "salted-cheese-foam-v1", number: "06", name: "Salted cheese foam v1.0", kind: "Topping", folder: "topping",
    description: "The cheese foam variation with Laughing Cow cheese.",
    time: "15 min", yield: "3 servings", tag: "Quick",
    ingredientGroups: [
      { title: "Cream cheese part", items: ["2 oz (about 50 g) cream cheese, softened", "1 block Laughing Cow cheese", "2 tbsp (about 26 g) heavy cream", "1 tbsp (about 10 g) sugar"] },
      { title: "Heavy cream part", items: ["2/3 cup (about 138 g) heavy cream", "2 tbsp (about 27 g) sugar", "1 tsp (about 3 g) sea salt", "1/2 tsp (about 1.5 g) vanilla"] },
    ],
    ingredients: ["About 1/4 cup (60 g) milk, plus 1–2 tbsp as needed"],
    method: ["Whisk softened cream cheese, Laughing Cow cheese, 2 tbsp heavy cream, and 1 tbsp sugar until smooth.", "In another bowl, whisk 2/3 cup heavy cream with 2 tbsp sugar, salt, and vanilla to soft peaks.", "Fold the cheese mixture into the softly whipped cream.", "Add about 1/4 cup milk, then more as needed, until the foam pours off a spoon."],
    note: "Do not overmix; the foam should stay pourable.",
  },
  {
    id: "osmanthus-syrup", number: "07", name: "Osmanthus syrup", kind: "Topping", folder: "topping",
    description: "Floral rock sugar syrup with tangerine.",
    time: "25–35 min + cooling", yield: "Not specified", tag: "Make ahead",
    ingredients: ["7 g dried osmanthus flowers", "200 ml water", "200 g rock sugar", "Juice of 1/2 tangerine", "A few strips of tangerine peel"],
    method: ["Lightly rinse the dried osmanthus and reserve the flowers.", "Bring water to a boil, add osmanthus, reduce heat, and simmer for 10–15 minutes.", "Strain, reserving the flowers. Return the infused water to the pot and bring back to a boil.", "Add rock sugar. Gently swirl the pot without stirring until it dissolves.", "Add tangerine juice and peel. Reduce heat to low and simmer for 15–20 minutes.", "Continue simmering until the syrup is slightly thinner than desired; it thickens as it cools.", "Remove from heat, stir the reserved flowers back in, and cool.", "Transfer to an airtight container and refrigerate."],
    note: "Swirl rather than stir to help keep the syrup clear.",
  },
];

export const recipes = [...drinks, ...toppings];
