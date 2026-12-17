"use client";

import { useEffect, useState } from "react";
import { HookSidebar } from "@/components/ui/HookSidebar";

type Heading = { text: string; id: string; num: string };

export function ArticleToc({ headings }: { headings: Heading[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!headings.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          const idx = headings.findIndex((h) => h.id === id);
          if (idx >= 0) setActiveIndex(idx);
        }
      },
      { rootMargin: "-10% 0px -80% 0px", threshold: 0 },
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  const items = headings.map((h) => ({
    label: `[${h.num}] ${h.text}`,
    href: `#${h.id}`,
  }));

  return (
    <HookSidebar
      label="TABLE OF CONTENTS"
      items={items}
      value={activeIndex}
      onChange={setActiveIndex}
      color="#E63900"
      dashed={false}
    />
  );
}
