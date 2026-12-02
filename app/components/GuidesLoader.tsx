"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Pip and Bit live in the site layout, so they appear on every page and stay with you between pages.
// The 3D code loads only after the page has finished loading, so it never slows down the first view.
const TourGuides = dynamic(() => import("./TourGuides"), { ssr: false });

export default function GuidesLoader() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let t = 0;
    const go = () => {
      t = window.setTimeout(() => setReady(true), 700);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      window.clearTimeout(t);
    };
  }, []);
  return ready ? <TourGuides /> : null;
}
