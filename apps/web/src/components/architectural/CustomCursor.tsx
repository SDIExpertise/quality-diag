"use client";

import { useEffect, useRef } from "react";

const TRAIL_LENGTH = 14;
const TRAIL_SAMPLE_PX = 24;

export function CustomCursor() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<HTMLDivElement[]>([]);
  const historyRef = useRef<Array<{ x: number; y: number }>>([]);
  const lastSampleRef = useRef<{ x: number; y: number } | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = dotRef.current;
    if (!dot) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    const render = () => {
      dot.style.transform = `translate(${x - 5}px, ${y - 5}px)`;
      const hist = historyRef.current;
      trailRefs.current.forEach((el, i) => {
        const p = hist[i];
        if (p && el) {
          const opacity = 1 - i / TRAIL_LENGTH;
          el.style.transform = `translate(${p.x - 1}px, ${p.y - 1}px)`;
          el.style.opacity = String(opacity * 0.6);
        } else if (el) {
          el.style.opacity = "0";
        }
      });
      frameRef.current = null;
    };

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;

      const last = lastSampleRef.current;
      if (!last || Math.hypot(x - last.x, y - last.y) >= TRAIL_SAMPLE_PX) {
        historyRef.current.unshift({ x, y });
        if (historyRef.current.length > TRAIL_LENGTH) historyRef.current.pop();
        lastSampleRef.current = { x, y };
      }

      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(render);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    render();
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div ref={wrapRef} className="qd-cursor-wrap" aria-hidden>
      <div ref={dotRef} className="qd-cursor-dot" />
      {Array.from({ length: TRAIL_LENGTH }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { if (el) trailRefs.current[i] = el; }}
          className="qd-cursor-trail"
          style={{ opacity: 0 }}
        />
      ))}
    </div>
  );
}
