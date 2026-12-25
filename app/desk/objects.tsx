import Image from "next/image";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

type ItemProps = { name: string; label: string; onTap: () => void; children: ReactNode };

export function Item({ name, label, onTap, children }: ItemProps) {
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number; moved: boolean } | null>(
    null,
  );
  const [position, setPosition] = useState<{ left: string; top: string; translate: string }>();

  function start(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    const b = e.currentTarget;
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
      style={position}
      aria-label={label}
      title={label}
      onPointerDown={start}
      onPointerMove={move}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClick={(e) => {
        if (!e.detail || !drag.current?.moved) onTap();
      }}
    >
      {children}
    </button>
  );
}

export function Photo() {
  const [back, flip] = useState(false);
  return (
    <Item name="photo" label="Flip Jelly’s photo" onTap={() => flip(!back)}>
      <span className="portrait" key={String(back)}>
        {back ? (
          <span>
            Jelly
            <br />
            Desk supervisor
            <br />
            U・ᴥ・U
          </span>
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
      <span className="caption">{back ? "↶" : "Jelly ♡"}</span>
    </Item>
  );
}
