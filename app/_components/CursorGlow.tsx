"use client";

import { useEffect, useRef } from "react";

/* Warm light that follows the mouse across the page, like the MoveX banner's
   hover key-light. Mouse/trackpad only (no touch), eased so it trails the cursor,
   fades out when the pointer leaves the window. */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -1000,
      y = -1000,
      tx = x,
      ty = y,
      raf = 0;

    const tick = () => {
      const k = reduced ? 1 : 0.14;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.setProperty("--gx", `${x.toFixed(1)}px`);
      el.style.setProperty("--gy", `${y.toFixed(1)}px`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (x < -900) {
        x = e.clientX;
        y = e.clientY;
      }
      tx = e.clientX;
      ty = e.clientY;
      el.dataset.on = "";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => delete el.dataset.on;

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} className="mvCursorGlow" aria-hidden />;
}
