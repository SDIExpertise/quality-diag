"use client";

import { useEffect, useRef } from "react";

const LERP = 0.12;
const SCALE_LERP = 0.18;
const SQUARE_PX = 10;
const RED = "198, 83, 88"; // var(--color-brand-red) as RGB

export function CustomCursor() {
  const squareRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const sq = squareRef.current;
    const cv = canvasRef.current;
    if (!sq || !cv) return;

    const ctx = cv.getContext("2d", { alpha: true })!;

    const resize = () => {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    };
    resize();

    // Start off-screen so the square doesn't flash at (0,0)
    let tx = -200, ty = -200;
    let cx = -200, cy = -200;
    let px = -200, py = -200;
    let visible = false;
    let targetScale = 1;
    let currentScale = 1;

    const tick = () => {
      cx += (tx - cx) * LERP;
      cy += (ty - cy) * LERP;
      currentScale += (targetScale - currentScale) * SCALE_LERP;

      const vel = Math.hypot(cx - px, cy - py);

      // Fade the trail each frame so it clears when the cursor stops
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "source-over";

      // Draw a new trail segment only when actually moving
      if (visible && vel > 0.4) {
        const alpha = Math.min(0.72, vel / 8);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx, cy);
        ctx.strokeStyle = `rgba(${RED},${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      sq.style.transform = `translate(${Math.round(cx - SQUARE_PX / 2)}px,${Math.round(cy - SQUARE_PX / 2)}px) scale(${currentScale.toFixed(3)})`;
      sq.style.opacity = visible ? "1" : "0";

      px = cx;
      py = cy;
      rafRef.current = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      if (!visible) {
        // Snap on first entry so the square doesn't lerp from off-screen
        cx = e.clientX; cy = e.clientY;
        px = e.clientX; py = e.clientY;
        visible = true;
      }
      tx = e.clientX;
      ty = e.clientY;
    };

    const onLeave = () => { visible = false; };
    const onEnter = () => { visible = true; };
    const onCursorHide = () => { targetScale = 0; };
    const onCursorShow = () => { targetScale = 1; };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    window.addEventListener("resize", resize);
    window.addEventListener("qd:cursor:hide", onCursorHide);
    window.addEventListener("qd:cursor:show", onCursorShow);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("resize", resize);
      window.removeEventListener("qd:cursor:hide", onCursorHide);
      window.removeEventListener("qd:cursor:show", onCursorShow);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="qd-cursor-wrap" aria-hidden>
      <canvas ref={canvasRef} className="qd-cursor-trail" />
      <div ref={squareRef} className="qd-cursor-square" />
    </div>
  );
}
