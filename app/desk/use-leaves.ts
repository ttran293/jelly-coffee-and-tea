import { useLayoutEffect, useRef, useState } from "react";

// Off-page rows must stay measurable when fonts load or the notebook resizes.
export function useLeaves(section: string) {
  const content = useRef<HTMLDivElement>(null);
  const [leaf, setLeaf] = useState(0);
  const [count, setCount] = useState(1);

  useLayoutEffect(() => {
    const area = content.current;
    if (!area) return;
    let anchor: Element | null = null;
    function layout() {
      if (!area || !area.clientHeight) return;
      const blocks = Array.from(area.children) as HTMLElement[];
      const heights = blocks.map((block) => {
        const css = getComputedStyle(block);
        return block.offsetHeight + parseFloat(css.marginTop) + parseFloat(css.marginBottom);
      });
      const capacity = area.clientHeight - 2;
      const pages: number[] = [];
      let page = 0,
        used = 0;
      for (const [i, block] of blocks.entries()) {
        const keep = block.matches("h2,h3,.guest-controls") ? (heights[i + 1] ?? 0) : 0;
        if (used && (used + heights[i] + keep > capacity || block.hasAttribute("data-chapter"))) {
          used = 0;
          page++;
        }
        pages.push(page);
        used += heights[i];
      }
      const active = Math.min(page, anchor ? (pages[blocks.indexOf(anchor as HTMLElement)] ?? leaf) : leaf);
      anchor = null;
      blocks.forEach((block, i) => block.toggleAttribute("data-away", pages[i] !== active));
      setCount(page + 1);
      setLeaf(active);
    }
    const resize = new ResizeObserver(layout);
    function watch() {
      if (!area) return;
      resize.disconnect();
      resize.observe(area);
      for (const block of area.children) resize.observe(block);
      layout();
    }
    function follow(event: Event) {
      if (event.target instanceof HTMLDetailsElement) {
        anchor = event.target;
        layout();
      }
    }
    const observer = new MutationObserver(watch);
    observer.observe(area, { childList: true });
    area.addEventListener("toggle", follow, true);
    watch();
    return () => {
      resize.disconnect();
      observer.disconnect();
      area.removeEventListener("toggle", follow, true);
    };
  }, [section, leaf]);
  return { content, leaf, count, setLeaf };
}
