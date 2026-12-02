import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Brand } from "@/shared/ui/brand";
import { CabinExplorer } from "@/features/cabin-explorer/components/cabin-explorer";
import { Hero } from "./hero";
import { LandingScrollMotion } from "./landing-scroll-motion";
import { Journey } from "@/features/journey/components/journey";
import { SiteHeader } from "./site-header";
import { CABINS } from "@/shared/config/mission-catalog";
import { reservationHref } from "@/shared/config/routes";
import { FAQ, LANDING_MEDIA } from "../model/content";

export function LandingPage() {
  return (
    <>
      <SiteHeader />
      <LandingScrollMotion>
        <Hero />
        <Journey />
        <section className="section station" id="station" aria-labelledby="station-title">
          <div className="shell">
            <div className="section-heading split-heading" data-mobile-reveal>
              <div>
                <p className="eyebrow">The station</p>
                <h2 className="display-heading" id="station-title">A room with <em>a planet.</em></h2>
              </div>
              <p>Drift into the observation lounge for sunrise, join a guided microgravity session or spend a quiet morning at your own window.</p>
            </div>
            <figure className="station-lounge" data-mobile-reveal>
              <Image src={LANDING_MEDIA.lounge} alt="An amber-lit lounge overlooking Earth through wide orbital station windows" fill quality={85} sizes="(max-width: 1400px) 92vw, 1280px" />
              <figcaption>Shared observation lounge</figcaption>
            </figure>
            <CabinExplorer />
          </div>
        </section>
        <section className="section missions" id="missions" aria-labelledby="missions-title">
          <div className="shell">
            <div className="section-heading" data-mobile-reveal>
              <p className="eyebrow">2031 missions</p>
              <h2 className="display-heading" id="missions-title">Choose <em>your orbit.</em></h2>
              <p>Every mission includes seven days in orbit, pre-flight training, meals and your return to Earth.</p>
            </div>
            <div className="mission-grid">
              {CABINS.map((cabin) => (
                <article className="mission-card" data-mobile-reveal key={cabin.id}>
                  <p className="eyebrow">{cabin.tier}</p>
                  <h3>{cabin.name}</h3>
                  <p className="mission-price">From <strong>{cabin.price}</strong> <span>USD per guest</span></p>
                  <ul>{cabin.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                  <Link className="button button-outline" href={reservationHref(cabin.id)} prefetch={false}>
                    <span>Choose {cabin.name}</span> <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section faq" id="faq" aria-labelledby="faq-title">
          <div className="shell faq-layout">
            <div className="section-heading" data-mobile-reveal>
              <p className="eyebrow">FAQ</p>
              <h2 className="display-heading" id="faq-title">Before <em>you go.</em></h2>
            </div>
            <div className="faq-list">
              {FAQ.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}<Plus size={19} aria-hidden="true" /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="closing" aria-labelledby="closing-title">
          <Image src={LANDING_MEDIA.hero} alt="" fill quality={85} sizes="100vw" />
          <div className="closing-inner shell">
            <h2 className="display-heading" id="closing-title">See Earth <em>for yourself.</em></h2>
            <Link className="button button-primary" href={reservationHref()} prefetch={false}>Reserve a seat <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>
      </LandingScrollMotion>
      <footer className="footer">
        <div className="shell footer-inner">
          <Brand />
          <p>Veyra Orbital is a fictional space travel concept.</p>
          <a href="#main-content" className="text-link">Back to top <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
