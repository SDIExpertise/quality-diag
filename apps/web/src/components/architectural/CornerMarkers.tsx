import type { ReactNode } from "react";

type Size = "sm" | "md" | "lg";

interface CornerMarkersProps {
  children: ReactNode;
  size?: Size;
  className?: string;
  corners?: Array<"tl" | "tr" | "bl" | "br">;
}

const sizeClass: Record<Size, string> = {
  sm: "qd-tick-plus qd-tick-plus--sm",
  md: "qd-tick-plus",
  lg: "qd-tick-plus qd-tick-plus--lg",
};

const offset: Record<Size, number> = { sm: 5, md: 7, lg: 10 };

export function CornerMarkers({
  children,
  size = "md",
  className = "",
  corners = ["tl", "tr", "bl", "br"],
}: CornerMarkersProps) {
  const o = offset[size];
  return (
    <div className={`relative ${className}`} aria-hidden="false">
      {children}
      {corners.includes("tl") && (
        <span className={sizeClass[size]} style={{ top: -o, left: -o }} aria-hidden />
      )}
      {corners.includes("tr") && (
        <span className={sizeClass[size]} style={{ top: -o, right: -o }} aria-hidden />
      )}
      {corners.includes("bl") && (
        <span className={sizeClass[size]} style={{ bottom: -o, left: -o }} aria-hidden />
      )}
      {corners.includes("br") && (
        <span className={sizeClass[size]} style={{ bottom: -o, right: -o }} aria-hidden />
      )}
    </div>
  );
}
