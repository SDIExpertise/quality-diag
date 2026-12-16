import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "fill" | "outline" | "ghost" | "editorial";

interface AnimatedButtonProps {
  href?: string;
  onClick?: () => void;
  label: string;
  hoverLabel?: string;
  icon?: ReactNode;
  variant?: Variant;
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  pixelReveal?: boolean;
}

const PIXEL_COLS = 10
const PIXEL_ROWS = 4
// Deterministic pseudo-random to avoid SSR/client hydration mismatch
const seededRand = (n: number) =>
  Math.abs(Math.sin(n * 127.1 + 83.9) * 43758.5453) % 1

function PixelGrid() {
  return (
    <span className="qd-btn-pixel-grid" aria-hidden>
      {Array.from({ length: PIXEL_COLS * PIXEL_ROWS }, (_, i) => {
        const col = i % PIXEL_COLS
        const baseDelay = (col / PIXEL_COLS) * 120
        const delay = Math.round(baseDelay + seededRand(i) * 40)
        return (
          <span
            key={i}
            className="qd-btn-pixel"
            style={{ '--pixel-delay': `${delay}ms` } as React.CSSProperties}
          />
        )
      })}
    </span>
  )
}

export function AnimatedButton({
  href,
  onClick,
  label,
  hoverLabel,
  icon = "→",
  variant = "fill",
  className = "",
  ariaLabel,
  external,
  type = "button",
  pixelReveal = false,
}: AnimatedButtonProps) {
  const inner = (
    <>
      {pixelReveal && <PixelGrid />}
      <span className="qd-btn-fill-label">
        <span className="qd-btn-fill-label-top">{label}</span>
        <span className="qd-btn-fill-label-bot" aria-hidden>
          {hoverLabel ?? label}
        </span>
      </span>
      <span className="qd-btn-fill-icon" aria-hidden>
        <span className="qd-btn-fill-icon-top">{icon}</span>
        <span className="qd-btn-fill-icon-bot">{icon}</span>
      </span>
    </>
  );

  const commonProps = {
    "data-variant": variant,
    ...(pixelReveal && { "data-pixel-reveal": "" }),
    className: `qd-btn-fill ${className}`,
    "aria-label": ariaLabel ?? label,
  };

  if (href) {
    const isProtocol = /^(tel:|mailto:|https?:)/.test(href);
    if (external || isProtocol) {
      const extraProps = external && !isProtocol ? { target: "_blank", rel: "noopener noreferrer" } : {};
      return (
        <a href={href} {...extraProps} {...commonProps}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} {...commonProps}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} {...commonProps}>
      {inner}
    </button>
  );
}
