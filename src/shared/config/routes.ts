import type { CabinId } from "./mission-catalog";

export function reservationHref(cabin?: CabinId) {
  return cabin ? { pathname: "/reserve", query: { cabin } } : "/reserve";
}
