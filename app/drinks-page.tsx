"use client";

import { useEffect, useState } from "react";
import { drinks, toppings, type Recipe } from "./recipes";
import { useVisits } from "./use-visits";
import Image from "next/image";
import Link from "next/link";
import { AVAILABLE_COLLECTIONS, THEME_COOKIE, type CollectionTheme } from "./theme";
import { Card3D } from "./card/studio";
import { MatchaGarden } from "./matcha-garden";
import { CARD_SIZE, cardDataUrl } from "./card/artwork";
import { CARD_RECIPES, FEATURED_CARD_INDEX, type CardRecipe } from "./card/recipes";
import { playMenu, playPaper, playTheme, setAudioEnabled, unlockAudio } from "./sound";

type SectionId = "about" | "drinks" | "toppings" | "appetizers" | "sauces" | "food" | "cocktails" | "mocktails" | "card";
const collectionSectionIds: Record<CollectionTheme, SectionId[]> = {
  spring: ["about", "drinks", "toppings", "card"],
  butter: ["about", "appetizers", "sauces", "food", "card"],
  blueberry: ["about", "cocktails", "mocktails", "card"],
};

const themes: { id: CollectionTheme; label: string; name: string; colors: string[] }[] = [
  { id: "spring", label: "Spring Mist", name: "coffee/tea", colors: ["#ffffff", "#263b5c", "#e0ffc9", "#cbd7fe"] },
  { id: "butter", label: "Butter Paper", name: "food", colors: ["#f4ebcf", "#292c3e", "#ae3854", "#2c7091"] },
  { id: "blueberry", label: "Blueberry", name: "drinks", colors: ["#232841", "#fbf3e5", "#a8d9f0", "#f3ae91"] },
];

function applyTheme(choice: CollectionTheme) {
  document.documentElement.dataset.theme = choice;
}

function saveThemeCookie(choice: CollectionTheme) {
  document.cookie = `${THEME_COOKIE}=${choice}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

const appetizers: Recipe[] = [
  {
    id: "sesame-cucumber-bites", number: "01", name: "Sesame cucumber bites", kind: "Appetizer", folder: "appetizer",
    description: "Crunchy cucumber, creamy yogurt, toasted sesame.",
    time: "15 min", yield: "12 bites", tag: "Starter recipe",
    ingredients: ["1 large cucumber", "1/2 cup thick plain Greek yogurt", "1 tsp lemon juice", "1 tsp toasted sesame oil", "1 tsp sesame seeds", "A pinch of salt", "Chili flakes and chopped scallions, optional"],
    method: [
      "Slice the cucumber into 12 thick rounds and pat the cut sides dry.",
      "Stir the yogurt with lemon juice, sesame oil, and salt.",
      "Spoon a little yogurt onto each cucumber round. Sprinkle with sesame seeds, and add chili flakes or scallions if you like.",
      "Serve right away so the cucumber stays crisp.",
    ],
    note: "A simple starting point for the appetizer folder; adjust the topping to taste.",
  },
];

const sauces: Recipe[] = [
  {
    id: "lemon-herb-yogurt-sauce", number: "01", name: "Lemon herb yogurt sauce", kind: "Sauce", folder: "sauce",
    description: "A bright spoonable sauce for vegetables, wraps, and bowls.",
    time: "10 min", yield: "about 3/4 cup", tag: "Starter recipe",
    ingredients: ["3/4 cup plain Greek yogurt", "1 tbsp lemon juice", "1 tbsp finely chopped dill or parsley", "1 small garlic clove, grated", "1 tbsp water, plus more as needed", "Salt and black pepper"],
    method: [
      "Stir the yogurt, lemon juice, herbs, and garlic together in a small bowl.",
      "Add water a little at a time until the sauce is as thick or pourable as you like.",
      "Season with salt and pepper. Taste and add more lemon if needed.",
    ],
    note: "Start with a little garlic; its flavor gets stronger as the sauce sits.",
  },
];

const food: Recipe[] = [
  {
    id: "garlic-mushroom-toast", number: "01", name: "Garlic mushroom toast", kind: "Food", folder: "food",
    description: "Golden mushrooms on warm, crunchy toast.",
    time: "20 min", yield: "2 toasts", tag: "Starter recipe",
    ingredients: ["2 thick slices of bread", "200 g mushrooms, sliced", "1 tbsp olive oil", "1 small garlic clove, minced", "1 tsp butter", "1 tsp lemon juice", "Salt and black pepper", "Chopped parsley, optional"],
    method: [
      "Toast the bread until golden and set it aside.",
      "Heat olive oil in a skillet over medium-high heat. Add mushrooms in one layer and cook for 5–7 minutes, stirring occasionally, until browned and their moisture has cooked off.",
      "Lower the heat. Stir in garlic and butter, and cook for about 1 minute until fragrant. Add lemon juice, salt, and pepper.",
      "Spoon the mushrooms over the toast and finish with parsley if using. Serve warm.",
    ],
    note: "Give the mushrooms room in the pan so they brown instead of steam.",
  },
];

const cocktails: Recipe[] = [
  {
    id: "blueberry-gin-fizz", number: "01", name: "Blueberry gin fizz", kind: "Cocktail", folder: "cocktail",
    description: "Blueberries, lemon, gin, and a sparkling finish.",
    time: "8 min", yield: "1 glass", tag: "Starter recipe",
    ingredients: ["8 fresh blueberries", "45 ml gin", "20 ml fresh lemon juice", "15 ml simple syrup", "60 ml chilled sparkling water", "Ice", "Lemon slice, optional"],
    method: [
      "Muddle the blueberries with the lemon juice and simple syrup in a shaker.",
      "Add gin and ice. Shake until cold, then strain into a glass filled with fresh ice.",
      "Top with sparkling water and garnish with lemon if you like.",
    ],
    note: "Taste the berries first; use a little less syrup when they are very sweet.",
  },
];

const mocktails: Recipe[] = [
  {
    id: "blueberry-lime-spritz", number: "01", name: "Blueberry lime spritz", kind: "Mocktail", folder: "mocktail",
    description: "A bright, bubbly blueberry drink without alcohol.",
    time: "7 min", yield: "1 glass", tag: "Starter recipe",
    ingredients: ["10 fresh blueberries", "20 ml fresh lime juice", "15 ml simple syrup", "120 ml chilled sparkling water", "Ice", "Mint sprig, optional"],
    method: [
      "Muddle the blueberries with lime juice and simple syrup in a glass.",
      "Fill the glass with ice and pour in the sparkling water.",
      "Stir gently and garnish with mint if you like.",
    ],
    note: "Add sparkling water just before serving to keep the bubbles lively.",
  },
];

const MAX_STACK_CARDS = 3;
const collectionCards: Record<CollectionTheme, CardRecipe[]> = {
  spring: CARD_RECIPES.filter((card) => [...drinks, ...toppings].some((recipe) => recipe.id === card.id)).slice(0, MAX_STACK_CARDS),
  butter: CARD_RECIPES.filter((card) => [...appetizers, ...sauces, ...food].some((recipe) => recipe.id === card.id)).slice(0, MAX_STACK_CARDS),
  blueberry: CARD_RECIPES.filter((card) => [...cocktails, ...mocktails].some((recipe) => recipe.id === card.id)).slice(0, MAX_STACK_CARDS),
};

const foodSections = [
  { id: "appetizers", title: "appetizers", description: "Little things to start with.", recipes: appetizers },
  { id: "sauces", title: "sauces", description: "The extras that bring a plate together.", recipes: sauces },
  { id: "food", title: "food", description: "Something good to sit down with.", recipes: food },
] as const;

const cocktailSections = [
  { id: "cocktails", title: "cocktails", description: "A little something to raise a glass to.", recipes: cocktails },
  { id: "mocktails", title: "mocktails", description: "All the fun, without the spirits.", recipes: mocktails },
] as const;



function RecipeEntry({ recipe, isOpen, onSelect }: { recipe: Recipe; isOpen: boolean; onSelect: (recipe: Recipe | null) => void }) {
  return <div className="drink-entry">
    <button id={`drink-${recipe.id}`} type="button" className="drink-row" onClick={() => onSelect(isOpen ? null : recipe)} aria-expanded={isOpen} aria-controls={`recipe-${recipe.id}`} aria-label={`${isOpen ? "Hide" : "Read"} ${recipe.name} recipe`}>
      <span className="drink-number">{recipe.number} /</span><span className="drink-info"><strong>{recipe.name}</strong><small>{recipe.description}</small></span><span className="drink-kind">{(recipe.typeLabel ?? recipe.kind).toUpperCase()}</span><span className="row-arrow" aria-hidden="true">{isOpen ? "−" : "+"}</span>
    </button>
    {isOpen && <article id={`recipe-${recipe.id}`} className="recipe-sheet" role="region" aria-labelledby={`recipe-title-${recipe.id}`}>
      <div className="recipe-sheet-head"><span className="recipe-overline">~/jelly/{recipe.folder ?? "recipe"}-{recipe.number}.txt <span>·</span> {(recipe.typeLabel ?? recipe.kind).toUpperCase()}</span><button type="button" className="recipe-close" onClick={() => { onSelect(null); document.getElementById(`drink-${recipe.id}`)?.focus(); }}>close ×</button></div>
      <div className={recipe.image ? "recipe-lead" : "recipe-lead recipe-lead--text"}>{recipe.image && <div className="recipe-image"><Image src={recipe.image} alt={`${recipe.name} in a glass`} width={150} height={160} sizes="(max-width: 520px) 92px, 150px" /></div>}<div className="recipe-lead-copy"><h2 id={`recipe-title-${recipe.id}`} className="recipe-title">{recipe.name}</h2><p className="recipe-intro">{recipe.description}</p><div className="recipe-facts"><span>TIME <strong>{recipe.time}</strong></span><span>MAKES <strong>{recipe.yield}</strong></span>{recipe.lastMade && <span>LAST MADE <strong>{recipe.lastMade}</strong></span>}{recipe.tag && <span>TAG <strong>{recipe.tag}</strong></span>}</div></div></div>
      <div className="recipe-columns"><section><h3>What you&apos;ll need</h3>{recipe.ingredientGroups?.map((group) => <div className="recipe-ingredient-group" key={group.title}><h4>{group.title}</h4><ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul></div>)}{recipe.ingredients.length > 0 && <ul className={recipe.ingredientGroups ? "recipe-extra-ingredients" : undefined}>{recipe.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>}</section><section><h3>Make it</h3><ol>{recipe.method.map((step) => <li key={step}>{step}</li>)}</ol></section></div>
      {recipe.note && <p className="lab-note"><strong>Note:</strong> {recipe.note}</p>}
      {recipe.variations && <div className="lab-note"><strong>Notes / variations</strong><ul>{recipe.variations.map((item) => <li key={item}>{item}</li>)}</ul></div>}
    </article>}
  </div>;
}

export default function DrinksPage({ initialTheme }: { initialTheme: CollectionTheme }) {
  const [theme, setTheme] = useState<CollectionTheme>(initialTheme);
  const [filter, setFilter] = useState<"All" | "Tea" | "Cocoa">("All");
  const [selected, setSelected] = useState<Recipe | null>(null);
  const visitCount = useVisits();
  const [activeSection, setActiveSection] = useState<SectionId>("about");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const visibleDrinks = drinks.filter((drink) => filter === "All" || drink.kind === filter);
  const studioCards = collectionCards[theme];
  const featuredIndex = theme === "spring" ? FEATURED_CARD_INDEX : 0;
  const featuredCard = studioCards[featuredIndex];
  const visibleSectionIds = collectionSectionIds[theme];
  const visibleExtraSections = theme === "butter" ? foodSections : theme === "blueberry" ? cocktailSections : [];
  const recipeCount = theme === "spring" ? drinks.length + toppings.length : theme === "butter" ? appetizers.length + sauces.length + food.length : cocktails.length + mocktails.length;

  useEffect(() => {
    saveThemeCookie(initialTheme);
    const section = window.location.hash.slice(1);
    if (["appetizers", "sauces", "food", "cocktails", "mocktails"].includes(section)) {
      window.history.replaceState(null, "", `${location.pathname}${location.search}#drinks`);
      document.getElementById("drinks")?.scrollIntoView();
    }
  }, [initialTheme]);

  useEffect(() => {
    const updateSection = () => {
      const readingLine = Math.min(window.innerHeight * 0.35, 280);
      let visibleSection: SectionId = "about";
      for (const id of collectionSectionIds[theme]) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= readingLine) visibleSection = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) visibleSection = "card";
      setActiveSection(visibleSection);
    };
    let frame = 0;
    const scheduleUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; updateSection(); });
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    scheduleUpdate();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
    };
  }, [theme]);

  function chooseTheme(choice: CollectionTheme) {
    if (choice === theme) return;
    setTheme(choice);
    setSelected(null);
    setFilter("All");
    setActiveSection("about");
    applyTheme(choice);
    saveThemeCookie(choice);
    window.history.replaceState(null, "", `${location.pathname}${location.search}`);
    window.scrollTo(0, 0);
  }

  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setAudioEnabled(next);
    if (next) unlockAudio();
  }


  return <>
    <div className="site-shell" id="top" onPointerDownCapture={() => { if (soundEnabled) unlockAudio(); }} onKeyDownCapture={(event) => { if (soundEnabled && (event.key === "Enter" || event.key === " ")) unlockAudio(); }} onClickCapture={(event) => {
      if (!soundEnabled || !(event.target instanceof Element)) return;
      const control = event.target.closest("button, a");
      if (!control || control.classList.contains("sound-toggle")) return;
      if (control.matches(".drink-row, .recipe-close")) playPaper(0.7);
      else if (control.matches(".theme-option") && control.getAttribute("aria-pressed") !== "true") playTheme();
      else if (control.matches(".sidebar-nav a")) playMenu();
    }}>
      <aside className="sidebar">
        <div className="identity"><div className="dog-kaomoji" aria-hidden="true"><span>U・ᴥ・U</span><small>~ woof ~</small></div><a href="#top" className="site-name">jelly&apos;s</a></div>
        <nav className="sidebar-nav" aria-label="Main navigation">{visibleSectionIds.map((id) => <a key={id} href={`#${id}`} className={activeSection === id ? "current" : undefined} aria-current={activeSection === id ? "location" : undefined}>{activeSection === id ? "> " : ""}{id === "drinks" ? "coffee/tea" : id}</a>)}</nav>
        <div className="theme-picker">
          <div className="sidebar-label">COLLECTION / <span>{themes.find((option) => option.id === theme)?.label}</span></div>
          <div className="theme-options" role="group" aria-label="Recipe collection">{themes.filter((option) => AVAILABLE_COLLECTIONS.includes(option.id)).map((option) => <button key={option.id} type="button" className={theme === option.id ? "theme-option active" : "theme-option"} onClick={() => chooseTheme(option.id)} aria-label={`${option.name}, ${option.label} theme`} aria-pressed={theme === option.id} title={`${option.name} · ${option.label}`}>
            <span className="theme-swatch" style={{ background: option.id === "spring" ? `linear-gradient(90deg, ${option.colors[0]} 0%, ${option.colors[2]} 50%, ${option.colors[3]} 100%)` : option.colors[0], color: option.colors[1], borderColor: option.colors[1] }}><i style={{ background: option.colors[2] }} /><i style={{ background: option.colors[3] }} /></span><span className="theme-name">{option.name}<small>{option.label}</small></span>
          </button>)}</div>
        </div>
        <div className="sound-setting"><span className="sidebar-label">SOUND</span><button type="button" className="sound-toggle" aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"} aria-pressed={soundEnabled} title={soundEnabled ? "Mute sounds" : "Enable sounds"} onClick={toggleSound}><span aria-hidden="true">♪</span> {soundEnabled ? "on" : "off"}</button></div>
        <div className="visit-count" aria-live="polite"><span>VISITS</span><strong>{visitCount === null ? "------" : String(visitCount).padStart(6, "0")}</strong></div>
        <div className="sidebar-bottom">{recipeCount} recipes in {themes.find((option) => option.id === theme)?.name}<br />last note: keep experimenting</div>
      </aside>

      <main className={`main-content${theme === "spring" ? " illustrated-notebook" : ""}`}>
        <section id="about" className="about about-first" aria-label="About this collection">
          {theme === "spring" ? <>
            <div className="notebook-intro">
              <div><span className="section-label">FOR SLOW MORNINGS & LITTLE BREAKS</span><h1>coffee and tea</h1></div>
            </div>
            <MatchaGarden />
          </> : <div className="about-hero"><div className="about-copy"><span className="section-label">ABOUT.TXT / {themes.find((option) => option.id === theme)?.label.toUpperCase()}</span><h1>{theme === "butter" ? "food log" : "drink log"}<span className="cursor">_</span></h1><p>{theme === "butter" ? "Appetizers, sauces, and food worth making again." : "Cocktails and mocktails for whatever the occasion calls for."}</p><div className="about-ascii" aria-hidden="true">{theme === "butter" ? "[ appetizer ] + [ sauce ] + [ food ]" : "[ cocktail ] + [ mocktail ] = ✦"}</div></div><div className="collection-hero-mark" aria-hidden="true"><span>{theme === "butter" ? "✳" : "✦"}</span><small>{theme === "butter" ? "made to share" : "cheers to that"}</small></div></div>}
        </section>

        {theme === "spring" && <><section id="drinks" className="recipe-section drink-list" aria-labelledby="drinks-title">
          <div className="section-heading chapter-heading"><span className="chapter-number" aria-hidden="true">01</span><div><span className="section-label">THE DAILY CUP</span><h2 id="drinks-title">Something to sip.</h2><p>Everyday favorites, with room to experiment.</p></div></div>
          <div className="chapter-recipes">
          <div className="list-header"><span>{String(visibleDrinks.length).padStart(2, "0")} RECIPES</span><div className="filters" role="group" aria-label="Filter drinks">{(["All", "Tea", "Cocoa"] as const).map((item) => <button type="button" key={item} onClick={() => { setFilter(item); setSelected(null); }} aria-pressed={filter === item}>{item.toLowerCase()}</button>)}</div></div>
          {visibleDrinks.map((drink) => <RecipeEntry key={drink.id} recipe={drink} isOpen={selected?.id === drink.id} onSelect={setSelected} />)}
          </div>
        </section>

        <section id="toppings" className="recipe-section topping-list" aria-labelledby="toppings-title">
          <div className="section-heading chapter-heading"><span className="chapter-number" aria-hidden="true">02</span><div><span className="section-label">THE FINISHING TOUCH</span><h2 id="toppings-title">A little extra.</h2><p>Foams, creams, and syrups to make it yours.</p></div></div>
          <div className="chapter-recipes">
          <div className="list-header"><span>{String(toppings.length).padStart(2, "0")} RECIPES</span></div>
          <div className="topping-recipes">
            {toppings.map((topping) => <RecipeEntry key={topping.id} recipe={topping} isOpen={selected?.id === topping.id} onSelect={setSelected} />)}
          </div></div>
        </section></>}
        {visibleExtraSections.map((section) => <section key={section.id} id={section.id} className="recipe-section" aria-labelledby={`${section.id}-title`}>
          <div className="section-heading"><span className="section-label">{section.title.toUpperCase()}.TXT</span><h2 id={`${section.id}-title`}>{section.title}</h2><p>{section.description}</p></div>
          <div className="list-header"><span>FILE NAME</span><span>{section.recipes.length} {section.recipes.length === 1 ? "FILE" : "FILES"}</span></div>
          {section.recipes.map((recipe) => <RecipeEntry key={recipe.id} recipe={recipe} isOpen={selected?.id === recipe.id} onSelect={setSelected} />)}
        </section>)}
        <section id="card" className="recipe-section home-card" aria-labelledby="card-title">
          <div className={`section-heading${theme === "spring" ? " chapter-heading" : ""}`}>{theme === "spring" && <span className="chapter-number" aria-hidden="true">03</span>}<div><span className="section-label">{theme === "spring" ? "FROM THE NOTEBOOK TO YOUR KITCHEN" : "CARD.TXT"}</span><h2 id="card-title">A recipe to keep.</h2><p>A little preview from the collection.</p></div></div>
          <Card3D theme={theme} recipes={studioCards} featuredIndex={featuredIndex} />
          <div className="home-card-preview">
            <div className="flat-grid">
              <figure><Image src={cardDataUrl(theme, featuredCard, "front")} width={CARD_SIZE.width} height={CARD_SIZE.height} unoptimized alt={`Recipe card front for ${featuredCard.title} with a small dog logo`} /><figcaption>FRONT / RECIPE {featuredCard.number}</figcaption></figure>
              <figure><Image src={cardDataUrl(theme, featuredCard, "back")} width={CARD_SIZE.width} height={CARD_SIZE.height} unoptimized alt="Jelly's stamp card with a dog mark and twelve numbered scalloped spaces in blue ink on white paper" /><figcaption>BACK / STAMP CARD</figcaption></figure>
            </div>
          </div>
          {theme === "spring" && <div className="recipe-pdf-download">
            <div><h3>Ten cards. One sheet.</h3><p>Five drink recipes, two copies each. Page one has two columns of five recipe cards; page two has ten matching Jelly&apos;s backs.</p></div>
            <a href="/downloads/jellys-lab-coffee-tea-recipes.pdf" download="jellys-coffee-tea-recipes.pdf">Download recipe PDF ↓</a>
            <small>US Letter · 100% / Actual size · Double-sided, flip on long edge · Cut into ten 3.5 × 2.1 inch cards, matching the preview proportions.</small>
          </div>}
        </section>
        <footer><Link href="/">return to desk</Link><a href="#top">back to top ↑</a></footer>
      </main>
    </div>

  </>;
}
