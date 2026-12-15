import type { ReactNode } from "react";
import { CornerMarkers } from "./CornerMarkers";

interface GridFrameProps {
  children: ReactNode;
  className?: string;
  grid?: boolean;
  corners?: boolean;
  topLeft?: ReactNode;
  topRight?: ReactNode;
  bottomLeft?: ReactNode;
  bottomRight?: ReactNode;
}

export function GridFrame({
  children,
  className = "",
  grid = true,
  corners = true,
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
}: GridFrameProps) {
  const inner = (
    <div className={`relative ${grid ? "qd-grid-plus" : ""} ${className}`}>
      {topLeft && (
        <div className="absolute top-4 left-4 z-10 qd-nav-item opacity-70">
          {topLeft}
        </div>
      )}
      {topRight && (
        <div className="absolute top-4 right-4 z-10 qd-nav-item opacity-70">
          {topRight}
        </div>
      )}
      {bottomLeft && (
        <div className="absolute bottom-4 left-4 z-10 qd-nav-item opacity-70">
          {bottomLeft}
        </div>
      )}
      {bottomRight && (
        <div className="absolute bottom-4 right-4 z-10 qd-nav-item opacity-70">
          {bottomRight}
        </div>
      )}
      {children}
    </div>
  );

  return corners ? <CornerMarkers size="md">{inner}</CornerMarkers> : inner;
}
