import type { ElementType, ReactNode } from "react";

type Scale = "xxl" | "xl" | "l";

interface UppercaseDisplayProps {
  as?: ElementType;
  scale?: Scale;
  className?: string;
  children: ReactNode;
}

const scaleClass: Record<Scale, string> = {
  xxl: "qd-display-xxl",
  xl: "qd-display-xl",
  l: "qd-display-l",
};

export function UppercaseDisplay({
  as: Tag = "h1",
  scale = "xxl",
  className = "",
  children,
}: UppercaseDisplayProps) {
  return <Tag className={`${scaleClass[scale]} ${className}`}>{children}</Tag>;
}
