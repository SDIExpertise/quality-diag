"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { SectionLabel } from "@/components/architectural/SectionLabel";
import { UppercaseDisplay } from "@/components/architectural/UppercaseDisplay";

const STEPS = [
  {
    num: "01",
    title: "Décrivez votre projet",
    desc: "Vente, location ou travaux : renseignez votre bien et votre situation. Nous qualifions les diagnostics réellement applicables.",
  },
  {
    num: "02",
    title: "Obtenez votre estimation",
    desc: "Recevez un devis détaillé, poste par poste, sans frais cachés. Adapté à votre bien et à vos échéances.",
  },
  {
    num: "03",
    title: "Réservez votre créneau",
    desc: "Choisissez le créneau d'intervention qui vous convient. Un diagnostiqueur certifié se déplace à l'adresse du bien.",
  },
  {
    num: "04",
    title: "Recevez votre confirmation",
    desc: "Vos rapports sont remis prêts à transmettre au notaire, au locataire ou à l'entreprise de travaux.",
  },
];

// x offset for each step creates the architectural staircase
const STEP_X = [8, 24, 40, 56];
// diamond cursor
const DIAMOND = "M12 2 L22 12 L12 22 L2 12 Z";

type Node = { x: number; y: number };

function buildStaircasePath(nodes: Node[], totalHeight: number): string {
  if (!nodes.length) return "";

  const parts: string[] = [];
  const first = nodes[0];

  // start from top of container down to first node
  parts.push(`M ${first.x} 0`);
  parts.push(`L ${first.x} ${first.y}`);

  for (let i = 1; i < nodes.length; i++) {
    const from = nodes[i - 1];
    const to = nodes[i];
    const dx = to.x - from.x;
    // bend region: go down, then 45° diagonal, then down again
    const bendRoom = Math.min(dx * 1.5, (to.y - from.y) * 0.3);
    const bendStart = from.y + bendRoom;
    const bendEnd = to.y - bendRoom;
    parts.push(`L ${from.x} ${bendStart}`);
    // 45° diagonal segment
    parts.push(`L ${to.x} ${bendEnd}`);
    parts.push(`L ${to.x} ${to.y}`);
  }

  // extend to bottom
  const last = nodes[nodes.length - 1];
  parts.push(`L ${last.x} ${totalHeight}`);

  return parts.join(" ");
}

function lengthAtY(path: SVGPathElement, total: number, y: number): number {
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).y < y) lo = mid;
    else hi = mid;
  }
  return hi;
}

export function MethodeRailSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const railContainerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const activeFillRef = useRef<SVGPathElement>(null);
  const cursorRef = useRef<SVGGElement>(null);
  const holeRef = useRef<SVGCircleElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const maskId = useRef(`methode-mask-${Math.random().toString(36).slice(2)}`);

  const [activeStep, setActiveStep] = useState(0);
  const [pathData, setPathData] = useState("");
  const [nodes, setNodes] = useState<Node[]>([]);
  const [svgHeight, setSvgHeight] = useState(0);
  const [reached, setReached] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gsapCtxRef = useRef<any>(null);

  const buildGeometry = useCallback(() => {
    const container = railContainerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const measuredNodes = stepRefs.current.map((el, i) => {
      if (!el) return { x: STEP_X[i], y: 0 };
      const rect = el.getBoundingClientRect();
      return {
        x: STEP_X[i],
        y: rect.top - containerRect.top + rect.height / 2,
      };
    });
    const height = container.offsetHeight;
    setNodes(measuredNodes);
    setPathData(buildStaircasePath(measuredNodes, height));
    setSvgHeight(height);
  }, []);

  useEffect(() => {
    // small delay to let layout settle
    const t = setTimeout(buildGeometry, 50);
    const ro = new ResizeObserver(buildGeometry);
    if (railContainerRef.current) ro.observe(railContainerRef.current);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, [buildGeometry]);

  // GSAP scroll animation
  useEffect(() => {
    if (!pathData || !nodes.length || !pathRef.current) return;

    let killed = false;

    async function init() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const { DrawSVGPlugin } = await import("gsap/DrawSVGPlugin");
      gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
      if (killed) return;

      const path = pathRef.current!;
      const activeFill = activeFillRef.current!;
      const cursor = cursorRef.current!;
      const hole = holeRef.current!;
      const total = path.getTotalLength();

      // compute length at each node y
      const nodeLengths = nodes.map((n) => lengthAtY(path, total, n.y));

      // start cursor at top of path
      const startPt = path.getPointAtLength(0);
      gsap.set(cursor, {
        x: startPt.x - 12,
        y: startPt.y - 12,
      });
      gsap.set(activeFill, { drawSVG: "0%" });

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 65%",
            end: "bottom 55%",
            scrub: 0.8,
            onUpdate: (self) => {
              const progress = self.progress;
              const len = progress * total;
              const pt = path.getPointAtLength(len);
              const ahead = path.getPointAtLength(Math.min(total, len + 2));

              // position cursor
              gsap.set(cursor, {
                x: pt.x - 12,
                y: pt.y - 12,
              });

              // rotate cursor in direction of travel
              const angle =
                (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
              gsap.set(cursor, { rotation: angle + 90 });

              // punch hole under cursor in mask
              hole?.setAttribute("cx", `${pt.x}`);
              hole?.setAttribute("cy", `${pt.y}`);

              // determine reached steps
              const reachedCount = nodeLengths.filter(
                (l) => l <= len + 2
              ).length;
              setReached(reachedCount);
              setActiveStep(Math.max(0, reachedCount - 1));
            },
          },
        });

        tl.to(activeFill, { drawSVG: "100%", ease: "none" });
      });

      gsapCtxRef.current = ctx;
    }

    init();

    return () => {
      killed = true;
      gsapCtxRef.current?.revert();
    };
  }, [pathData, nodes]);

  const mid = maskId.current;
  const svgWidth = Math.max(...STEP_X) + 20;

  return (
    <section ref={sectionRef} className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left — sticky title */}
          <div
            ref={leftColRef}
            className="lg:col-span-4 lg:sticky lg:top-28 self-start"
          >
            <SectionLabel number="007">Notre méthode</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Quatre étapes,
              <br />
              zéro <em>zone d&rsquo;ombre.</em>
            </UppercaseDisplay>
            <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
              Une méthode structurée, tracée et documentée — de la qualification
              initiale à la remise des rapports.
            </p>

            {/* Dynamic phase counter */}
            <div
              className="mt-8 font-[family-name:var(--font-plex-mono)] text-xs tracking-[0.2em] uppercase"
              style={{ color: "var(--color-brand-red)" }}
            >
              <span className="text-[var(--color-ink-muted)]">Phase active</span>
              <span className="ml-2 tabular-nums">
                {String(activeStep + 1).padStart(2, "0")} / 04
              </span>
              <span className="ml-2 text-[var(--color-ink)]">
                —{" "}
                {activeStep === 0
                  ? "Qualification"
                  : activeStep === 1
                    ? "Estimation"
                    : activeStep === 2
                      ? "Planification"
                      : "Remise DDT"}
              </span>
            </div>
          </div>

          {/* Right — animated steps */}
          <div
            ref={railContainerRef}
            className="lg:col-span-8 relative border-t border-[var(--color-border)]"
          >
            {/* SVG rail overlay */}
            {pathData && svgHeight > 0 && (
              <svg
                ref={svgRef}
                className="pointer-events-none absolute left-0 top-0 overflow-visible"
                width={svgWidth}
                height={svgHeight}
                aria-hidden
              >
                <defs>
                  {/* fade-in gradient at top */}
                  <linearGradient
                    id={`${mid}-fade`}
                    gradientUnits="userSpaceOnUse"
                    x1={0}
                    y1={0}
                    x2={0}
                    y2={nodes[0]?.y ?? 40}
                  >
                    <stop offset="0" stopColor="black" stopOpacity={0} />
                    <stop offset="1" stopColor="black" />
                  </linearGradient>

                  {/* mask: fade top + punch hole under cursor */}
                  <mask
                    id={mid}
                    maskUnits="userSpaceOnUse"
                    x={-8}
                    y={-8}
                    width={svgWidth + 16}
                    height={svgHeight + 16}
                  >
                    <rect
                      x={-8}
                      y={-8}
                      width={svgWidth + 16}
                      height={svgHeight + 16}
                      fill={`url(#${mid}-fade)`}
                    />
                    {/* punch out node circles */}
                    {nodes.map((n, i) => (
                      <circle key={i} cx={n.x} cy={n.y} r={5} fill="black" />
                    ))}
                    {/* punch out cursor footprint */}
                    <circle ref={holeRef} r={6} fill="black" />
                  </mask>
                </defs>

                {/* dashed base rail */}
                <g mask={`url(#${mid})`}>
                  <path
                    ref={pathRef}
                    d={pathData}
                    fill="none"
                    strokeWidth={1.25}
                    strokeDasharray="2 5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="rgba(26,26,26,0.2)"
                  />
                  {/* active fill — DrawSVG animates this */}
                  <path
                    ref={activeFillRef}
                    d={pathData}
                    fill="none"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="#E63900"
                  />
                </g>

                {/* step node circles */}
                {nodes.map((n, i) => {
                  const covered = i < reached;
                  return (
                    <circle
                      key={i}
                      cx={n.x}
                      cy={n.y}
                      r={covered ? 4 : 4.5}
                      strokeWidth={1.5}
                      fill={covered ? "#E63900" : "transparent"}
                      stroke={covered ? "#E63900" : "rgba(26,26,26,0.25)"}
                      style={{ transition: "fill 0.3s, stroke 0.3s, r 0.3s" }}
                    />
                  );
                })}

                {/* cursor — diamond */}
                <g ref={cursorRef} style={{ transformOrigin: "12px 12px" }}>
                  <path
                    d={DIAMOND}
                    fill="#E63900"
                    stroke="#E63900"
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                    filter="drop-shadow(0 0 3px rgba(230,57,0,0.5))"
                  />
                </g>
              </svg>
            )}

            {/* Step list */}
            <ol>
              {STEPS.map((step, idx) => {
                const isActive = idx === activeStep;
                const isPast = idx < activeStep;
                return (
                  <li
                    key={step.num}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    className="grid grid-cols-12 gap-6 py-8 border-b border-[var(--color-border)]"
                    style={{
                      transition: "opacity 0.4s ease",
                      opacity: isActive ? 1 : isPast ? 0.7 : 0.4,
                    }}
                  >
                    {/* step label — offset right to clear SVG rail */}
                    <span
                      className="col-span-12 sm:col-span-2 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] tabular-nums"
                      style={{
                        color: isActive
                          ? "var(--color-brand-red)"
                          : "var(--color-ink-muted)",
                        paddingLeft: `${STEP_X[idx] + 20}px`,
                        transition: "color 0.3s",
                      }}
                    >
                      Étape {step.num}
                    </span>

                    <div className="col-span-12 sm:col-span-10 flex-1">
                      <h3
                        className="font-[family-name:var(--font-space-grotesk)] text-xl font-medium"
                        style={{
                          color: "var(--color-ink)",
                          transition: "color 0.3s",
                        }}
                      >
                        {step.title}
                      </h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-xl">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
