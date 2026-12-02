"use client";

import { useEffect, useRef, type ReactNode } from "react";

const MOBILE_MOTION = "(max-width: 767px) and (prefers-reduced-motion: no-preference)";
const REVEAL_THRESHOLD = 0.16;

export function LandingScrollMotion({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = main.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const media = window.matchMedia(MOBILE_MOTION);
    const observer = new IntersectionObserver((entries) => {
      if (!media.matches) return;
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < REVEAL_THRESHOLD) continue;
        target.setAttribute("data-mobile-revealed", "true");
        observer.unobserve(target);
      }
    }, { threshold: REVEAL_THRESHOLD });

    function configure() {
      observer.disconnect();
      if (!media.matches) return;
      element?.querySelectorAll("[data-mobile-reveal]:not([data-mobile-revealed])")
        .forEach((target) => observer.observe(target));
    }

    configure();
    media.addEventListener("change", configure);
    return () => {
      media.removeEventListener("change", configure);
      observer.disconnect();
    };
  }, []);

  return <main id="main-content" ref={main}>{children}</main>;
}
