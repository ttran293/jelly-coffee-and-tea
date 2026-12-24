"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import { useLeaves } from "./use-leaves";
import { usePageTurn } from "./use-page-turn";
import { recipes, drinks } from "../recipes";
import { MatchaGarden } from "../matcha-garden";
import { useVisits } from "../use-visits";
import { playPaper, setAudioEnabled, unlockAudio } from "../sound";
import { Item, Photo } from "./objects";
import { Guestbook } from "./guestbook";
import { RecipeCards } from "./recipe-cards";

const showCards = false;
const tabs = { cover: "Cover", index: "Recipes", cards: "Cards" };
const visibleTabs = (Object.keys(tabs) as (keyof typeof tabs)[]).filter((tab) => showCards || tab !== "cards");
type Page = keyof typeof tabs | "read" | "guest";
const pageOrder: Page[] = ["cover", "index", "read", "cards", "guest"];
const key = "jelly.desk.v1";
type Book = { notes?: Record<string, string>; favorites: string[]; stamps?: string[]; sound: boolean };
const blank: Book = { favorites: [], sound: true };

function loadBook(): Book {
  const data = JSON.parse(localStorage.getItem(key) || "null");
  if (!data) return blank;
  if (!Array.isArray(data.favorites)) throw Error("Invalid notebook");
  return {
    ...(data.notes && typeof data.notes === "object" ? { notes: data.notes } : {}),
    favorites: data.favorites.filter((id: string) => recipes.some((r) => r.id === id)),
    ...(Array.isArray(data.stamps) ? { stamps: data.stamps } : {}),
    sound: data.sound !== false,
  };
}

export default function Desk() {
  const visits = useVisits();
  const [page, setPage] = useState<Page>("cover");
  const [number, setNumber] = useState(0);
  const [book, setBook] = useState(blank);
  const [temporary, setTemporary] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [layout, setLayout] = useState(0);
  const [notice, setNotice] = useState("");
  const { content, leaf, count, setLeaf } = useLeaves(page + number);
  const { sheet, overlay, fold, prepareTurn } = usePageTurn(page + number + ":" + leaf);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const lastWheel = useRef(-Infinity);
  const indexLeaf = useRef(0);
  const r = recipes[number];
  const favorite = book.favorites.includes(r.id);
  const visible = recipes.filter(
    (recipe) =>
      (!favoritesOnly || book.favorites.includes(recipe.id)) &&
      [
        recipe.name,
        recipe.kind,
        recipe.description,
        ...recipe.ingredients,
        ...(recipe.ingredientGroups ?? []).flatMap((g) => g.items),
      ]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase().trim()),
  );

  useEffect(() => {
    function sync() {
      setLeaf(0);
      const [hash, context] = location.hash.slice(1).split("/");
      const current = recipes.findIndex((recipe) => recipe.id === context);
      if (current >= 0) setNumber(current);
      const id = recipes.findIndex((recipe) => hash === recipe.id || hash === "drink-" + recipe.id);
      if (id >= 0) {
        setNumber(id);
        setPage("read");
      } else if (hash === "card" || hash === "print" || hash === "cards") {
        setPage(showCards ? "cards" : "index");
      } else if (hash === "drinks" || hash === "toppings") {
        setFilter(hash === "toppings" ? "Topping" : "");
        setPage("index");
      } else if (hash === "index" || hash === "guest") {
        if (hash === "index") setLeaf(indexLeaf.current);
        setPage(hash);
      } else {
        setPage("cover");
        setNumber(0);
      }
    }
    const frame = requestAnimationFrame(() => {
      try {
        const stored = loadBook();
        setAudioEnabled(stored.sound);
        setBook(stored);
      } catch {
        setTemporary(true);
      }
      sync();
    });
    window.addEventListener("hashchange", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
    };
  }, [setLeaf]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  function update(patch: Partial<Book>) {
    const next = { ...book, ...patch };
    setBook(next);
    if (!temporary) {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        setTemporary(true);
      }
    }
  }

  function go(next: Page, index = number, backward = pageOrder.indexOf(next) < pageOrder.indexOf(page)) {
    const target = next === "cover" ? 0 : index;
    if (next === page && target === number) {
      if (leaf) turn(0);
      return;
    }
    prepareTurn(backward);
    if (page === "index") indexLeaf.current = leaf;
    if (next === "cover") indexLeaf.current = 0;
    setLeaf(next === "index" ? indexLeaf.current : 0);
    setPage(next);
    setNumber(target);
    setNotice("");
    if (book.sound) playPaper(0.6);
    const hash =
      "#" +
      (next === "read" ? recipes[target].id : next === "cover" ? next : next + "/" + recipes[target].id);
    if (location.hash !== hash) window.history.pushState(null, "", hash);
    requestAnimationFrame(() => sheet.current?.focus({ preventScroll: true }));
  }

  function turn(destination: number) {
    if (destination === leaf || destination < 0 || destination >= count) return;
    prepareTurn(destination < leaf);
    setLeaf(destination);
    if (book.sound) playPaper(0.6);
    requestAnimationFrame(() => sheet.current?.focus({ preventScroll: true }));
  }

  function stamp() {
    update({ favorites: favorite ? book.favorites.filter((id) => id !== r.id) : [...book.favorites, r.id] });
    setNotice((favorite ? "Removed from favorites · " : "★ Saved · ") + r.name);
  }

  function ingredients(items: string[]) {
    return items.map((item) => {
      const id = r.id + ":" + item;
      return (
        <label key={id}>
          <input
            type="checkbox"
            checked={checked.includes(id)}
            onChange={(e) =>
              setChecked(e.target.checked ? [...checked, id] : checked.filter((value) => value !== id))
            }
          />
          {item}
        </label>
      );
    });
  }

  return (
    <main
      id="jdesk"
      onPointerDownCapture={() => {
        if (book.sound) unlockAudio();
      }}
    >
      <div className="mat">
        <div className="brand">
          <h1>jelly’s</h1>
          <span>
            <Image src="/desk/pup.png" width={44} height={32} alt="" />
          </span>
        </div>
        <div className="reset">
          <button
            aria-pressed={book.sound}
            onClick={() => {
              setAudioEnabled(!book.sound);
              if (!book.sound) unlockAudio();
              update({ sound: !book.sound });
            }}
          >
            ♪ {book.sound ? "on" : "off"}
          </button>
          <button onClick={() => setLayout(layout + 1)}>↺ Tidy desk</button>
        </div>
        <section className={"journal " + (page === "cover" ? "" : "open")} aria-label="Recipe notebook">
          <nav className="tabs" aria-label="Notebook">
            {visibleTabs.map((tab) => (
              <button
                key={tab}
                aria-current={tab === page || (tab === "index" && page === "read") ? "page" : undefined}
                onClick={() => go(tab)}
              >
                {tabs[tab]}
              </button>
            ))}
          </nav>
          <div className="rings" />
          <div
            ref={sheet}
            onKeyDown={(e) => {
              if (
                page === "cover" ||
                e.target instanceof HTMLInputElement ||
                e.altKey ||
                e.ctrlKey ||
                e.metaKey
              )
                return;
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                turn(leaf + (e.key === "ArrowRight" ? 1 : -1));
              }
            }}
            onTouchStart={(e) => {
              swipe.current =
                e.touches.length === 1 && !(e.target as HTMLElement).closest("canvas,input")
                  ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
                  : null;
            }}
            onTouchEnd={(e) => {
              if (!swipe.current || page === "cover") return;
              const dx = e.changedTouches[0].clientX - swipe.current.x;
              const dy = e.changedTouches[0].clientY - swipe.current.y;
              swipe.current = null;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(leaf + (dx < 0 ? 1 : -1));
            }}
            onWheel={(e) => {
              if (
                page === "cover" ||
                e.ctrlKey ||
                Math.abs(e.deltaY) < 8 ||
                (e.target as HTMLElement).closest("canvas")
              )
                return;
              const now = e.timeStamp;
              const idle = now - lastWheel.current;
              lastWheel.current = now;
              if (idle > 300) turn(leaf + Math.sign(e.deltaY));
            }}
            tabIndex={-1}
            className={page === "cover" ? "page cover-page" : "page"}
            key={page + number}
            aria-label={page === "read" ? r.name : page}
          >
            {page === "cover" ? (
              <>
                <small>RECIPE NOTEBOOK &nbsp; / &nbsp; VOL. 01</small>
                <h2>Coffee &amp; Tea</h2>
                <MatchaGarden colored />
              </>
            ) : (
              <div className="inside">
                {page === "index" && (
                  <div className="index-head">
                    <h2>Recipe index</h2>
                    <div className="tools">
                      <input
                        type="search"
                        aria-label="Find a recipe or ingredient"
                        placeholder="Recipe or ingredient"
                        value={filter}
                        onChange={(e) => {
                          setLeaf(0);
                          setFilter(e.target.value);
                        }}
                      />
                      <button
                        aria-pressed={favoritesOnly}
                        onClick={() => {
                          setLeaf(0);
                          setFavoritesOnly(!favoritesOnly);
                        }}
                      >
                        {favoritesOnly ? "★" : "☆"} Favorites
                      </button>
                    </div>
                  </div>
                )}
                <div ref={content} className="leaf-body">
                  {page === "index" && (
                    <>
                      {!visible.length && (
                        <p>
                          No recipes here.{" "}
                          <button
                            onClick={() => {
                              setFilter("");
                              setFavoritesOnly(false);
                            }}
                          >
                            Show all
                          </button>
                        </p>
                      )}
                      {visible.map((recipe) => (
                        <button
                          className="row"
                          data-chapter={
                            !filter.trim() && !favoritesOnly && recipe === recipes[drinks.length]
                              ? ""
                              : undefined
                          }
                          key={recipe.id}
                          onClick={() => go("read", recipes.indexOf(recipe))}
                        >
                          <small>
                            {book.favorites.includes(recipe.id)
                              ? "★"
                              : String(recipes.indexOf(recipe) + 1).padStart(2, "0")}
                          </small>
                          <span>{recipe.name}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {page === "read" && (
                    <>
                      <small>
                        {[r.kind, r.time, r.yield].filter((x) => x !== "Not specified").join(" · ")}
                      </small>
                      <h2>{r.name}</h2>
                      <div className="tools">
                        <button onClick={stamp} aria-pressed={favorite}>
                          {favorite ? "★ Saved" : "☆ Save"}
                        </button>
                        {showCards && <button onClick={() => go("cards")}>View card</button>}
                      </div>
                      <p>{r.description}</p>
                      {r.ingredientGroups?.map((g) => (
                        <Fragment key={g.title}>
                          <h3>{g.title}</h3>
                          {ingredients(g.items)}
                        </Fragment>
                      ))}
                      {r.ingredients.length > 0 && (
                        <>
                          <h3>{r.ingredientGroups ? "To finish" : "Ingredients"}</h3>
                          {ingredients(r.ingredients)}
                        </>
                      )}
                      <h3>Method</h3>
                      {r.method.map((step, i) => (
                        <ol key={step} start={i + 1}>
                          <li>{step}</li>
                        </ol>
                      ))}
                      {r.note && <p>{r.note}</p>}
                      {r.variations?.map((text) => (
                        <p key={text}>{text}</p>
                      ))}
                      {r.lastMade && <small>Last made {r.lastMade}</small>}
                    </>
                  )}
                  {showCards && page === "cards" && <RecipeCards recipeId={r.id} />}
                  {page === "guest" && <Guestbook />}
                </div>
              </div>
            )}
            {page !== "cover" && (
              <div className="foot">
                {leaf > 0 ? (
                  <button onClick={() => turn(leaf - 1)}>← Back</button>
                ) : (
                  <button onClick={() => go(page === "index" ? "cover" : "index")}>
                    ← {page === "index" ? "Cover" : "Index"}
                  </button>
                )}
                {page === "cards" ? <span /> : (
                  <span className="folio" aria-live="polite" aria-label={`Page ${leaf + 1} of ${count}`}>
                    {leaf + 1} / {count}
                  </span>
                )}
                {leaf + 1 < count ? (
                  <button className="next-leaf" onClick={() => turn(leaf + 1)}>
                    Next →
                  </button>
                ) : page === "read" ? (
                  <button onClick={() => go("read", (number + 1) % recipes.length)}>Next recipe →</button>
                ) : page === "index" ? (
                  showCards && <button onClick={() => go("cards")}>Cards →</button>
                ) : (
                  <button onClick={() => go("cover")}>Cover →</button>
                )}
              </div>
            )}
          </div>
          <div ref={overlay} className="turn-layer" inert aria-hidden="true" />
          <canvas ref={fold} className="paper-fold" aria-hidden="true" />
        </section>
        <Fragment key={layout}>
          <Photo />
          <Item
            name="glass"
            label="Surprise me with a drink"
            onTap={() =>
              go("read", (number + 1 + Math.floor(Math.random() * (drinks.length - 1))) % drinks.length)
            }
          >
            <Image src="/desk/iced-coffee.svg" width={240} height={240} alt="" draggable={false} />
          </Item>
          <Item
            name="pencil"
            label="Search recipes"
            onTap={() => {
              go("index");
              requestAnimationFrame(() =>
                sheet.current?.querySelector<HTMLInputElement>("input[type=search]")?.focus(),
              );
            }}
          >
            <span>JELLY ✦ HB</span>
          </Item>
          <Item name="mail" label="Open guestbook" onTap={() => go("guest")}>
            <span>guestbook</span>
            <i>♥</i>
          </Item>
          <Item name="seal" label={(favorite ? "Unsave " : "Save ") + r.name} onTap={stamp}>
            <span>{favorite ? "★" : "☆"}</span>
          </Item>
        </Fragment>
        {visits !== null && <div className="desk-visits">visits {String(visits).padStart(6, "0")}</div>}
        <div role="status" className="notice">
          {notice || (temporary ? "Changes last until reload" : "")}
        </div>
      </div>
    </main>
  );
}
