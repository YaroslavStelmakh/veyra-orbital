import { useState } from "react";
import { CABINS, type CabinId } from "@/shared/config/mission-catalog";

type GalleryState = {
  selected: CabinId;
  displayed: CabinId;
  loaded: ReadonlySet<CabinId>;
};

export function useCabinGallery() {
  const [gallery, setGallery] = useState<GalleryState>({
    selected: CABINS[0].id,
    displayed: CABINS[0].id,
    loaded: new Set(),
  });
  const [windowView, setWindowView] = useState(false);
  const { selected, displayed } = gallery;
  const cabin = CABINS.find(({ id }) => id === selected) ?? CABINS[0];

  function toggleWindowView() {
    setWindowView((previous) => !previous);
  }

  function select(id: CabinId) {
    setGallery((previous) => ({
      ...previous,
      selected: id,
      displayed: previous.loaded.has(id) ? id : previous.displayed,
    }));
  }

  function move(direction: -1 | 1) {
    const index = CABINS.findIndex(({ id }) => id === selected);
    const next = CABINS[(index + direction + CABINS.length) % CABINS.length];
    if (next) select(next.id);
  }

  function showWhenLoaded(id: CabinId) {
    setGallery((previous) => ({
      ...previous,
      loaded: new Set(previous.loaded).add(id),
      displayed: previous.selected === id ? id : previous.displayed,
    }));
  }

  return { cabin, selected, displayed, windowView, select, move, showWhenLoaded, toggleWindowView };
}
