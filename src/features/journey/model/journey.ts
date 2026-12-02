import { STATION_IMAGE } from "@/shared/config/media";

export const JOURNEY = [
  {
    id: "launch",
    title: "Leave the ground.",
    label: "Launch",
    description: "The cabin goes quiet in the final seconds before liftoff. Then the engines ignite and the ground falls away beneath you.",
    image: "/media/launch-v2.webp",
    position: "60% center",
  },
  {
    id: "orbit",
    title: "Watch Earth curve.",
    label: "Orbit",
    description: "Once the engines cut, gravity gives way. Take a moment to look out the window as the blue edge of Earth comes into view.",
    image: "/media/orbit-v2.webp",
    position: "64% center",
  },
  {
    id: "station",
    title: "Come aboard.",
    label: "Station",
    description: "Dock with Veyra and settle into life above the Earth. For seven days, your view changes with every orbit.",
    image: STATION_IMAGE,
    position: "62% center",
  },
  {
    id: "return",
    title: "See home again.",
    label: "Return",
    description: "On the way down, a brief glow fills the window. Then the parachutes open, the view steadies and Earth rushes up to meet you.",
    image: "/media/return-v2.webp",
    position: "66% center",
  },
] as const;
