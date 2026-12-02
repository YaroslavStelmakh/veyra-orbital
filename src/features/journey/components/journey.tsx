"use client";

import Image from "next/image";
import { JOURNEY } from "../model/journey";

import { useActiveChapter } from "../hooks/use-active-chapter";

export function Journey() {
  const { story, chapters, active } = useActiveChapter();

  return (
    <section id="journey" aria-labelledby="journey-title" className="journey">
      <div className="section-heading shell" data-mobile-reveal>
        <p className="eyebrow">The journey</p>
        <h2 id="journey-title" className="display-heading">From liftoff <em>to landing.</em></h2>
      </div>
      <div className="journey-story" ref={story}>
        <div className="journey-stage">
          {JOURNEY.map((chapter, index) => (
            <div className="journey-scene" key={chapter.id} data-active={active === index} aria-hidden="true">
              <Image src={chapter.image} alt="" quality={85} fill sizes="100vw" style={{ objectPosition: chapter.position }} />
            </div>
          ))}
          <nav className="journey-rail" aria-label="Flight phases">
            {JOURNEY.map((chapter, index) => (
              <a href={`#phase-${chapter.id}`} key={chapter.id} aria-current={index === active ? "step" : undefined}>
                <span />{chapter.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="journey-chapters">
          {JOURNEY.map((chapter, index) => (
            <article id={`phase-${chapter.id}`} key={chapter.id} className="journey-chapter" ref={(element) => { chapters.current[index] = element; }}>
              <div className="journey-still" data-mobile-reveal>
                <Image src={chapter.image} alt="" quality={85} fill sizes="(max-width: 767px) 100vw, 45vw" style={{ objectPosition: chapter.position }} />
              </div>
              <div className="shell journey-copy" data-mobile-reveal>
                <p className="eyebrow"><span>{String(index + 1).padStart(2, "0")}</span> {chapter.label}</p>
                <h3>{chapter.title}</h3>
                <p>{chapter.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
