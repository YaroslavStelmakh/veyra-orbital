import { useEffect, useRef, useState } from "react";
import { JOURNEY } from "../model/journey";

const DESKTOP_MOTION = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

export function useActiveChapter() {
  const story = useRef<HTMLDivElement>(null);
  const chapters = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_MOTION);
    const section = story.current;
    if (!section) return;

    let frame = 0;
    let listening = false;

    function updateChapter() {
      frame = 0;
      const centerline = window.innerHeight * 0.55;
      const current = chapters.current.findIndex((chapter) => (
        chapter !== null && chapter.getBoundingClientRect().bottom >= centerline
      ));
      setActive(current === -1 ? JOURNEY.length - 1 : current);
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(updateChapter);
    }

    function stop() {
      if (listening) {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
      listening = false;
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && media.matches) {
        listening = true;
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        stop();
      }
    });

    function configure() {
      observer.disconnect();
      stop();
      if (media.matches && section) observer.observe(section);
    }

    configure();
    media.addEventListener("change", configure);
    return () => {
      media.removeEventListener("change", configure);
      observer.disconnect();
      stop();
    };
  }, []);

  return { story, chapters, active };
}
