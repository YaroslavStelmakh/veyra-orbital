export const CABINS = [
  {
    id: "horizon",
    name: "Horizon",
    tier: "The essential orbital stay",
    highlights: ["Private Earth-facing window", "Single-guest cabin", "Shared observation lounge"],
    price: "$180,000",
  },
  {
    id: "zenith",
    name: "Zenith",
    tier: "A wider view of home",
    highlights: ["Wraparound Earth view", "Room for up to two guests", "Reserved lounge sessions"],
    price: "$260,000",
  },
  {
    id: "elysian",
    name: "Elysian",
    tier: "A cupola of your own",
    highlights: ["Private observation cupola", "Room for up to two guests", "Dedicated mission concierge"],
    price: "$390,000",
  },
] as const;

export type CabinId = (typeof CABINS)[number]["id"];

export const MISSIONS = [
  { id: "VO-01", date: "2031-05-17", label: "17 May 2031", range: "17–24 May 2031" },
  { id: "VO-02", date: "2031-08-09", label: "9 August 2031", range: "9–16 August 2031" },
  { id: "VO-03", date: "2031-11-22", label: "22 November 2031", range: "22–29 November 2031" },
] as const;

export type MissionDate = (typeof MISSIONS)[number]["date"];

export function isCabinId(value: unknown): value is CabinId {
  return CABINS.some((cabin) => cabin.id === value);
}
