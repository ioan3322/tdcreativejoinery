"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Text below the fold rises into place as it scrolls into view; text already on screen keeps the page-load reveal.
export default function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = [...document.querySelectorAll<HTMLElement>("main :is(h2, h3, p)")]
      // Elements still "hidden" are picked up again, since a re-run (dev Strict Mode) disconnects the previous observer.
      .filter((element) => element.dataset.reveal === "hidden" || (!element.dataset.reveal && element.getBoundingClientRect().top > innerHeight));
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
        const element = entry.target as HTMLElement;
        element.style.transitionDelay = `${Math.min(index, 4) * 90}ms`;
        element.dataset.reveal = "shown";
        observer.unobserve(element);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach((element) => { element.dataset.reveal = "hidden"; observer.observe(element); });
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
