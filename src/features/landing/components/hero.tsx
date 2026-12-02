import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { reservationHref } from "@/shared/config/routes";
import { LANDING_MEDIA } from "../model/content";
import { HeroAmbient } from "./hero-ambient";

const mobilePhoto = getImageProps({
  src: LANDING_MEDIA.heroMobile,
  width: 1024,
  height: 1536,
  alt: "",
  quality: 85,
  sizes: "(max-aspect-ratio: 2/3) 66vh, 100vw",
}).props;

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-photo">
          <picture>
            <source media="(max-width: 767px)" srcSet={mobilePhoto.srcSet} sizes={mobilePhoto.sizes} />
            <Image src={LANDING_MEDIA.hero} alt="" fill quality={85} loading="eager" fetchPriority="high" sizes="100vw" />
          </picture>
        </div>
        <div className="hero-sunlight" />
        <div className="hero-shade" />
      </div>
      <HeroAmbient />
      <div className="hero-content shell">
        <div className="hero-intro">
          <p className="eyebrow hero-kicker"><span className="status-dot" /> First departures · 2031</p>
          <h1 className="display-heading hero-title" id="hero-title">
            <span>A week above</span>{" "}<em>Earth.</em>
          </h1>
          <p className="hero-description">Seven days aboard a private orbital station, with the whole planet outside your window.</p>
          <div className="hero-actions flex flex-wrap items-center">
            <Link className="button button-primary" href={reservationHref()} prefetch={false}>
              Reserve a seat <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <a className="text-link" href="#journey">Explore the journey <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="hero-meta">
          <a href="#journey" className="scroll-link"><ArrowDown size={14} aria-hidden="true" /> Scroll to explore</a>
          <dl className="hero-specs">
            <div><dt>Altitude</dt><dd>420 km</dd></div>
            <div><dt>Duration</dt><dd>7 days</dd></div>
            <div><dt>First flight</dt><dd>May 2031</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
