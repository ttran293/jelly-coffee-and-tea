import Image from "next/image";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

export function tidyDesk(mat: HTMLElement, reset: () => void) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reset();
    return;
  }

  const items = () => Array.from(mat.querySelectorAll<HTMLButtonElement>("[data-desk-item]"));
  const before = new Map(items().map((item) => [item.dataset.deskItem, item.getBoundingClientRect()]));
  // Measure home positions using the current responsive layout before the next paint.
  flushSync(reset);
  let delay = 0;
  for (const item of items()) {
    const from = before.get(item.dataset.deskItem);
    if (!from) continue;
    const to = item.getBoundingClientRect();
    const dx = from.left - to.left + (from.width - to.width) / 2;
    const dy = from.top - to.top + (from.height - to.height) / 2;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) continue;
    const motion = item.animate(
      [{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }],
      {
        duration: Math.min(850, 420 + distance * .55),
        delay,
        fill: "backwards",
        easing: "cubic-bezier(.28,.04,.18,1)",
      },
    );
    motion.id = "tidy";
    delay += 55;
  }
}

type ItemProps = { name: string; label: string; onTap: (item: HTMLButtonElement) => void; children: ReactNode };

export function Item({ name, label, onTap, children }: ItemProps) {
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number; moved: boolean } | null>(
    null,
  );
  const [position, setPosition] = useState<{ left: string; top: string; translate: string }>();
  const returning = useRef<Animation | undefined>(undefined);

  function start(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    const b = e.currentTarget;
    returning.current = b.getAnimations().find((animation) => animation.id === "tidy");
    returning.current?.pause();
    // offsetLeft omits the translation from the previous drop.
    const bounds = b.getBoundingClientRect();
    const mat = b.parentElement!.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: bounds.left - mat.left + (bounds.width - b.offsetWidth) / 2,
      top: bounds.top - mat.top + (bounds.height - b.offsetHeight) / 2,
      moved: false,
    };
    b.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const origin = drag.current;
    if (!origin || origin.id !== e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget;
    const desk = b.parentElement!;
    const dx = e.clientX - origin.x,
      dy = e.clientY - origin.y;
    if (!origin.moved && Math.hypot(dx, dy) < 6) return;
    returning.current?.cancel();
    returning.current = undefined;
    origin.moved = true;
    // Fractional positions keep objects reachable after a resize.
    const viewport = document.documentElement.clientWidth;
    const gutter = desk.getBoundingClientRect().left;
    const x = Math.max(0, Math.min(1, (origin.left + dx + gutter) / Math.max(1, viewport - b.offsetWidth)));
    const y = Math.max(0, Math.min(1, (origin.top + dy) / Math.max(1, desk.clientHeight - b.offsetHeight)));
    setPosition({
      left: `calc(50% + ${(x - 0.5) * 100}vw)`,
      top: `${y * 100}%`,
      translate: `${-100 * x}% ${-100 * y}%`,
    });
  }

  return (
    <button
      className={"obj " + name}
      data-desk-item={name}
      style={position}
      aria-label={label}
      title={label}
      onPointerDown={start}
      onPointerMove={move}
      onLostPointerCapture={() => {
        returning.current?.play();
        returning.current = undefined;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClick={(e) => {
        if (!e.detail || !drag.current?.moved) onTap(e.currentTarget);
      }}
    >
      {children}
    </button>
  );
}

function Paw() {
  return (
    <svg viewBox="0 0 48 46" fill="currentColor" aria-hidden="true">
      <ellipse cx="7" cy="19" rx="4.5" ry="7" transform="rotate(-26 7 19)" />
      <ellipse cx="17.5" cy="10" rx="5" ry="7.5" transform="rotate(-9 17.5 10)" />
      <ellipse cx="30" cy="9" rx="5" ry="7.4" transform="rotate(12 30 9)" />
      <ellipse cx="41" cy="18" rx="4.5" ry="7" transform="rotate(27 41 18)" />
      <path d="M10 33C16 27 17 20 24 20S33 27 38 33C43 40 36 46 29 43Q24 41 19 43C10 46 5 40 10 33Z" />
    </svg>
  );
}

type Print = { id: number; x: number; y: number };

export function PawStamp() {
  const [prints, setPrints] = useState<Print[]>([]);
  const sequence = useRef(0);

  function stamp(item: HTMLButtonElement) {
    const mat = item.parentElement!.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    const print = {
      id: sequence.current++,
      x: (box.left + box.width / 2 - mat.left) / mat.width,
      y: (box.top + box.height / 2 - mat.top) / mat.height,
    };
    setPrints((previous) => [...previous.slice(-39), print]);
  }

  return (
    <>
      {prints.map(({ id, x, y }) => (
        <span
          key={id}
          className="paw-print"
          aria-hidden="true"
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
        >
          <Paw />
        </span>
      ))}
      <Item name="seal" label="Stamp a paw print" onTap={stamp}>
        <Paw />
      </Item>
    </>
  );
}

export function Photo() {
  const [back, flip] = useState(false);
  return (
    <Item name="photo" label="Flip Jelly’s photo" onTap={() => flip(!back)}>
      <span className="portrait" key={String(back)}>
        {back ? (
          <span>woof</span>
        ) : (
          <Image
            src="/desk/jelly-hammock.jpg"
            width={1152}
            height={2048}
            sizes="(max-width: 680px) 32vw, 360px"
            alt="Jelly smiling in a green hammock under the trees"
            draggable={false}
          />
        )}
      </span>
      <span className="caption">{back ? "\u00a0" : "Jelly ♡"}</span>
    </Item>
  );
}
