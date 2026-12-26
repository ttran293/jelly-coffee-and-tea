"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import { useLeaves } from "./use-leaves";
import { usePageTurn } from "./use-page-turn";
import { recipes, drinks } from "../recipes";
import { MatchaGarden } from "../matcha-garden";
import { useVisits } from "../use-visits";
import { playPaper, setAudioEnabled, unlockAudio } from "../sound";
import { Item, PawStamp, Photo, tidyDesk } from "./objects";
import { Guestbook } from "./guestbook";
import { MusicPlayer } from "./music-player";

const tabs = [
  { id: "cover", label: "Cover" },
  { id: "index", label: "Recipes" },
] as const;
const pageOrder = ["cover", "index", "read", "guest"] as const;
type Page = (typeof pageOrder)[number];
const key = "jelly.desk.v1";

export default function Desk() {
  const visits = useVisits();
  const [page, setPage] = useState<Page>("cover");
  const [number, setNumber] = useState(0);
  const [sound, setSound] = useState(true);
  const [temporary, setTemporary] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [layout, setLayout] = useState(0);
  const mat = useRef<HTMLDivElement>(null);
  const { content, leaf, count, setLeaf } = useLeaves(page + number);
  const { sheet, overlay, fold, prepareTurn } = usePageTurn(page + number + ":" + leaf);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const lastWheel = useRef(-Infinity);
  const indexLeaf = useRef(0);
  const r = recipes[number];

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
        setPage("index");
      } else if (hash === "drinks" || hash === "toppings") {
        setLeaf(hash === "toppings" ? 1 : 0);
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
        const enabled = JSON.parse(localStorage.getItem(key) || "{}")?.sound !== false;
        setAudioEnabled(enabled);
        setSound(enabled);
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

  function toggleSound() {
    setAudioEnabled(!sound);
    if (!sound) unlockAudio();
    setSound(!sound);
    try {
      const settings = JSON.parse(localStorage.getItem(key) || "{}");
      localStorage.setItem(key, JSON.stringify({ ...settings, sound: !sound }));
      setTemporary(false);
    } catch {
      setTemporary(true);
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
    if (sound) playPaper(0.6);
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
    if (sound) playPaper(0.6);
    requestAnimationFrame(() => sheet.current?.focus({ preventScroll: true }));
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
        if (sound) unlockAudio();
      }}
    >
      <div className="mat" ref={mat}>
        <header className="desk-header">
          <h1 className="brand" aria-label="Jelly’s">
            {Array.from("jelly’s", (letter, index) => (
              <span key={index} aria-hidden="true" style={{ animationDelay: `${index * 65}ms` }}>
                {letter}
              </span>
            ))}
          </h1>
          <div className="reset">
            <button
              aria-label="Music and desk sounds"
              title={sound ? "Mute all sounds" : "Unmute all sounds"}
              aria-pressed={sound}
              onClick={toggleSound}
            >
              ♪ {sound ? "on" : "off"}
            </button>
            <MusicPlayer muted={!sound} />
            <button
              aria-label="Tidy desk"
              title="Tidy desk"
              onClick={() => tidyDesk(mat.current!, () => setLayout((value) => value + 1))}
            >
              ↺<span> Tidy desk</span>
            </button>
          </div>
        </header>
        <section className={"journal " + (page === "cover" ? "" : "open")} aria-label="Recipe notebook">
          <nav className="tabs" aria-label="Notebook">
            {tabs.map(({ id: tab, label }) => (
              <button
                key={tab}
                aria-current={tab === page || (tab === "index" && page === "read") ? "page" : undefined}
                onClick={() => go(tab)}
              >
                {label}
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
                <MatchaGarden />
                <button
                  className="cover-corner"
                  aria-label="Open recipe index"
                  title="Turn to recipes"
                  onClick={() => go("index")}
                />
              </>
            ) : (
              <div className="inside">
                {page === "index" && <h2 className="index-head">Recipe index</h2>}
                <div ref={content} className="leaf-body">
                  {page === "index" &&
                    recipes.map((recipe, index) => (
                      <button
                        className="row"
                        data-chapter={index === drinks.length ? "" : undefined}
                        key={recipe.id}
                        onClick={() => go("read", index)}
                      >
                        <small>{String(index + 1).padStart(2, "0")}</small>
                        <span>{recipe.name}</span>
                      </button>
                    ))}
                  {page === "read" && (
                    <>
                      <small>
                        {[r.kind, r.time, r.yield].filter((x) => x !== "Not specified").join(" · ")}
                      </small>
                      <h2>{r.name}</h2>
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
                <span className="folio" aria-live="polite" aria-label={`Page ${leaf + 1} of ${count}`}>
                  {leaf + 1} / {count}
                </span>
                {leaf + 1 < count ? (
                  <button onClick={() => turn(leaf + 1)}>
                    Next →
                  </button>
                ) : page === "read" ? (
                  <button onClick={() => go("read", (number + 1) % recipes.length)}>Next recipe →</button>
                ) : page === "guest" ? (
                  <button onClick={() => go("cover")}>Cover →</button>
                ) : null}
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
            <Image src="/desk/coffee.webp" width={520} height={538} alt="" draggable={false} unoptimized />
          </Item>
          <Item name="pencil" label="Open recipe index" onTap={() => go("index")}>
            <span>JELLY ✦ HB</span>
          </Item>
          <Item name="mail" label="Open guestbook" onTap={() => go("guest")}>
            <span>guestbook</span>
          </Item>
          <PawStamp />
        </Fragment>
        {visits !== null && (
          <div className="desk-visits">
            Total visits <strong>{visits.toLocaleString("en-US")}</strong>
          </div>
        )}
        <div role="status" className="notice">
          {temporary ? "Sound preference resets on reload" : ""}
        </div>
      </div>
    </main>
  );
}
