"use client";

import { useEffect, useRef } from "react";
import type { TextSegment } from "./ScrollTextReveal";

interface GsapWordRevealProps {
  segments: TextSegment[];
  as?: "h1" | "h2" | "h3";
  displayClass?: string;
  className?: string;
  baseColor?: string;
  revealColor?: string;
  scrub?: number;
  start?: string;
  end?: string;
}

export function GsapWordReveal({
  segments,
  as: Tag = "h2",
  displayClass = "qd-display-xl",
  className = "",
  baseColor = "#B8B7B2",
  revealColor = "#1A1A1A",
  scrub = 0.4,
  start = "top 85%",
  end = "bottom 30%",
}: GsapWordRevealProps) {
  const containerRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const words = wordRefs.current.filter(Boolean) as HTMLElement[];
    if (!words.length) return;

    // Set initial color immediately (SSR-safe)
    words.forEach((w) => { w.style.color = baseColor; });

    let killed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let gsapCtx: any;

    async function init() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (killed) return;

      gsap.registerPlugin(ScrollTrigger);

      gsapCtx = gsap.context(() => {
        gsap.fromTo(
          words,
          { color: baseColor },
          {
            color: revealColor,
            duration: 1,
            stagger: { amount: 0.7, from: "start" },
            ease: "power1.inOut",
            scrollTrigger: {
              trigger: container,
              start,
              end,
              scrub,
            },
          },
        );
      });
    }

    init();

    return () => {
      killed = true;
      gsapCtx?.revert();
    };
  }, [segments, baseColor, revealColor, scrub, start, end]);

  return (
    <Tag
      ref={containerRef as React.RefObject<HTMLHeadingElement>}
      className={`${displayClass} ${className}`}
    >
      {segments.map((seg, i) => {
        const inner = (
          <span
            key={i}
            ref={(el) => { wordRefs.current[i] = el; }}
            style={{ color: baseColor, display: "inline" }}
          >
            {seg.text}
          </span>
        );
        return (
          <span key={i}>
            {seg.italic ? <em>{inner}</em> : inner}
            {!seg.lineBreakAfter && i < segments.length - 1 && " "}
            {seg.lineBreakAfter && <br />}
          </span>
        );
      })}
    </Tag>
  );
}
