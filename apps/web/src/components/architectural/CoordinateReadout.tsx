"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

interface CoordinateReadoutProps {
  trackRef?: RefObject<HTMLElement | null>;
  defaultX?: number;
  defaultY?: number;
  label?: string;
  className?: string;
}

export function CoordinateReadout({
  trackRef,
  defaultX = 128,
  defaultY = 96,
  label,
  className = "",
}: CoordinateReadoutProps) {
  const [pos, setPos] = useState({ x: defaultX, y: defaultY, visible: !trackRef });
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const target = trackRef?.current;
    if (!target) return;
    const onMove = (e: MouseEvent) => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect();
        setPos({
          x: Math.round(e.clientX - rect.left),
          y: Math.round(e.clientY - rect.top),
          visible: true,
        });
      });
    };
    const onEnter = () => setPos((p) => ({ ...p, visible: true }));
    const onLeave = () => setPos((p) => ({ ...p, visible: false }));
    target.addEventListener("mousemove", onMove);
    target.addEventListener("mouseenter", onEnter);
    target.addEventListener("mouseleave", onLeave);
    return () => {
      target.removeEventListener("mousemove", onMove);
      target.removeEventListener("mouseenter", onEnter);
      target.removeEventListener("mouseleave", onLeave);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [trackRef]);

  const style = trackRef
    ? {
        left: pos.x + 16,
        top: pos.y + 16,
        opacity: pos.visible ? 1 : 0,
        transition: "opacity 160ms ease",
      }
    : undefined;

  return (
    <div
      className={`qd-coord-readout absolute ${className}`}
      style={style}
      aria-hidden
    >
      <div>X:{String(pos.x).padStart(3, "0")}PX</div>
      <div>Y:{String(pos.y).padStart(3, "0")}PX</div>
      {label && <div className="mt-1 opacity-70">{label}</div>}
    </div>
  );
}
