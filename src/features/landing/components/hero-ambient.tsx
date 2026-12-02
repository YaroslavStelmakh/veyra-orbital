"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./hero-ambient.css";

const MIN_VISIBLE_RATIO = 0.1;

function useHeroVisibility() {
  const layer = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;

    let inView = false;
    const update = () => setVisible(inView && document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      inView = (entry?.intersectionRatio ?? 0) >= MIN_VISIBLE_RATIO;
      update();
    }, { threshold: MIN_VISIBLE_RATIO });

    observer.observe(element);
    document.addEventListener("visibilitychange", update);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return { layer, visible };
}

export function HeroAmbient() {
  const { layer, visible } = useHeroVisibility();
  const [paused, setPaused] = useState(false);
  const label = paused ? "Resume background animation" : "Pause background animation";

  return (
    <>
      <div className="hero-ambient" ref={layer} aria-hidden="true" data-playing={visible && !paused}>
        <span className="hero-ambient-satellite" />
        <span className="hero-ambient-meteor" />
      </div>
      <button
        className="hero-ambient-toggle"
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setPaused((previous) => !previous)}
      >
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </>
  );
}
