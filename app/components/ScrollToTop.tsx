"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// When the page changes, start at the top (unless the link points to a section with #)
export function ScrollToTop() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default ScrollToTop;
