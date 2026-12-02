"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./hero-ambient.css";

const MIN_VISIBLE_RATIO = 0.1;
const COMET_LANES = ["upper", "middle", "lower"] as const;
const STAR_TILE_COLUMNS = 10;
const STAR_CELL_PERCENT = 100 / STAR_TILE_COLUMNS;
const STAR_TILES = ["first", "second"] as const;
const STARS = createStars();

function createStars() {
  let seed = 2719;

  function random() {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return seed / 2 ** 32;
  }

  return Array.from({ length: STAR_TILE_COLUMNS ** 2 }, (_, index) => {
    const column = index % STAR_TILE_COLUMNS;
    const row = Math.floor(index / STAR_TILE_COLUMNS);
    return {
      id: index,
      left: `${((column + random()) * STAR_CELL_PERCENT).toFixed(2)}%`,
      top: `${((row + random()) * STAR_CELL_PERCENT).toFixed(2)}%`,
      width: Number((0.7 + random() * 1.1).toFixed(2)),
      opacity: Number((0.35 + random() * 0.5).toFixed(2)),
    };
  });
}

function HeroStarField() {
  return (
    <span className="hero-ambient-stars">
      <span className="hero-ambient-star-track">
        {STAR_TILES.map((tile) => (
          <span className="hero-ambient-star-tile" key={tile}>
            {STARS.map(({ id, ...style }) => <span className="hero-ambient-star" key={id} style={style} />)}
          </span>
        ))}
      </span>
    </span>
  );
}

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
        <HeroStarField />
        {COMET_LANES.map((lane) => <span className="hero-ambient-comet" data-lane={lane} key={lane} />)}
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
