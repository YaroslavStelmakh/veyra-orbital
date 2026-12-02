import { CABINS, MISSIONS } from "@/shared/config/mission-catalog";
import type { GuestField } from "./reservation";

export const RESERVATION_STEPS = [
  { id: "mission", label: "Mission", title: "Choose a mission date" },
  { id: "cabin", label: "Cabin", title: "Choose your cabin" },
  { id: "guest", label: "Guest", title: "Guest details" },
  { id: "confirm", label: "Confirm", title: "Review your request" },
] as const;

export const FINAL_STEP = RESERVATION_STEPS.length - 1;

export const MISSION_OPTIONS = MISSIONS.map((mission) => ({
  value: mission.date,
  label: mission.range,
  details: `Mission ${mission.id}`,
}));

export const CABIN_OPTIONS = CABINS.map((cabin) => ({
  value: cabin.id,
  label: cabin.name,
  details: cabin.tier,
}));

export const GUEST_FIELDS = [
  { id: "fullName", label: "Full name", type: "text", autoComplete: "name", maxLength: 100 },
  { id: "email", label: "Email address", type: "email", autoComplete: "email", maxLength: 254 },
] as const;

export type ReservationErrors = Partial<Record<GuestField | "selection" | "submission", string>>;
