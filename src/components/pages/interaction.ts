import { useEffect, useRef, type PointerEvent, type RefObject } from "react";

/** Moves the glow/tilt of the nearest [data-glow] card under a mouse pointer. */
export function glowAt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
  const el = e.target.closest<HTMLElement>("[data-glow]");
  if (!el) return;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  el.style.setProperty("--mx", `${x}px`);
  el.style.setProperty("--my", `${y}px`);
  el.style.setProperty("--rx", `${(y / r.height - 0.5) * -9}deg`);
  el.style.setProperty("--ry", `${(x / r.width - 0.5) * 9}deg`);
}

/** Left/right arrow keys pressed while focus is inside `ref` step a slider by -1/+1. */
export function useArrowKeys(ref: RefObject<HTMLElement | null>, step: (d: number) => void) {
  const latest = useRef(step);
  useEffect(() => { latest.current = step; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); latest.current(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); latest.current(-1); }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [ref]);
}
