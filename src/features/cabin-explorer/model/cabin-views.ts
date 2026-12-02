import type { CabinId } from "@/shared/config/mission-catalog";

type CabinView = {
  description: string;
  image: string;
  imageAlt: string;
  windowFocus: string;
};

export const CABIN_VIEWS = {
  horizon: {
    description: "An intimate cabin with a dedicated Earth-facing window. Wake to the blue of the Pacific and fall asleep as the lights of cities pass below.",
    image: "/media/horizon-v2.webp",
    imageAlt: "Warm single-guest cabin with an oval window looking down at Earth",
    windowFocus: "91% 39%",
  },
  zenith: {
    description: "A spacious suite with wraparound glazing and room to float together as dawn moves across the curve of the planet.",
    image: "/media/zenith-v2.webp",
    imageAlt: "Orbital bedroom suite with panoramic windows and a view of Earth's limb",
    windowFocus: "66% 35%",
  },
  elysian: {
    description: "Our largest suite. Spend a quiet hour in your private observation cupola as Earth slides beneath the glass.",
    image: "/media/elysian-v2.webp",
    imageAlt: "Private observation suite with floor-to-ceiling views of Earth",
    windowFocus: "56% 41%",
  },
} satisfies Record<CabinId, CabinView>;
