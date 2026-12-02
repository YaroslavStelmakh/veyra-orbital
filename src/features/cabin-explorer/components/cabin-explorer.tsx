"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Scan } from "lucide-react";
import { CABINS } from "@/shared/config/mission-catalog";
import { reservationHref } from "@/shared/config/routes";
import { useCabinGallery } from "../hooks/use-cabin-gallery";
import { CABIN_VIEWS } from "../model/cabin-views";

export function CabinExplorer() {
  const { cabin, selected, displayed, windowView, select, move, showWhenLoaded, toggleWindowView } = useCabinGallery();
  const { description } = CABIN_VIEWS[selected];

  return (
    <div className="explorer" aria-labelledby="cabin-explorer-title">
      <div className="explorer-frame" data-window-view={windowView}>
        {CABINS.map(({ id }) => {
          const { image, imageAlt, windowFocus } = CABIN_VIEWS[id];
          return (
            <div className="explorer-photo" key={id} data-visible={id === displayed} aria-hidden={id !== displayed}>
              <Image
                src={image} alt={imageAlt} quality={85} fill
                sizes="(max-width: 767px) 100vw, (max-width: 1400px) 61vw, 820px"
                style={{ transformOrigin: windowFocus }} onLoad={() => showWhenLoaded(id)}
              />
            </div>
          );
        })}
        <button type="button" className="window-view" onClick={toggleWindowView} aria-pressed={windowView}>
          <Scan size={17} aria-hidden="true" /> Window view
        </button>
        <div className="explorer-controls">
          <button type="button" className="icon-button" onClick={() => move(-1)} aria-label="Previous cabin"><ChevronLeft size={19} aria-hidden="true" /></button>
          <button type="button" className="icon-button" onClick={() => move(1)} aria-label="Next cabin"><ChevronRight size={19} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="explorer-panel">
        <h3 className="eyebrow" id="cabin-explorer-title">Explore the cabins</h3>
        <fieldset className="cabin-options">
          <legend className="sr-only">Choose a cabin to explore</legend>
          {CABINS.map(({ id, name }) => (
            <label key={id}>
              <input type="radio" name="explore-cabin" value={id} checked={id === selected} onChange={() => select(id)} />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <div className="explorer-details" aria-live="polite">
          <p className="explorer-name">{cabin.name}</p>
          <p>{description}</p>
          <ul>
            {cabin.highlights.map((highlight) => <li key={highlight}><Check size={14} aria-hidden="true" /> {highlight}</li>)}
          </ul>
        </div>
        <Link className="text-link" href={reservationHref(cabin.id)} prefetch={false}>
          Request this cabin <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
