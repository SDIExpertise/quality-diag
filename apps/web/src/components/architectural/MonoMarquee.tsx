interface MonoMarqueeProps {
  items: string[];
  speed?: number;
  className?: string;
}

export function MonoMarquee({ items, speed = 40, className = "" }: MonoMarqueeProps) {
  const doubled = [...items, ...items];
  return (
    <div className={`qd-marquee ${className}`} aria-hidden>
      <div
        className="qd-marquee-track"
        style={{ animationDuration: `${speed}s` }}
      >
        {doubled.map((item, i) => (
          <span key={`${item}-${i}`} className="qd-marquee-item">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
