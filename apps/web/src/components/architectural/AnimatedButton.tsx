import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "fill" | "outline" | "ghost";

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
}: AnimatedButtonProps) {
  const inner = (
    <>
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
