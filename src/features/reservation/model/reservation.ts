import { z } from "zod";
import { CABINS, MISSIONS } from "@/shared/config/mission-catalog";

const missionDates = MISSIONS.map(({ date }) => date);
const cabinIds = CABINS.map(({ id }) => id);

export const guestSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100, "Use 100 characters or fewer."),
  email: z.string().trim().max(254, "Use 254 characters or fewer.").pipe(z.email("Enter a valid email address.")),
});

export const reservationSchema = z.strictObject({
  requestId: z.uuidv4(),
  missionDate: z.enum(missionDates, { error: "Choose a mission date." }),
  cabinId: z.enum(cabinIds, { error: "Choose a cabin." }),
  fullName: guestSchema.shape.fullName,
  email: guestSchema.shape.email,
});

export type Reservation = z.infer<typeof reservationSchema>;
export type GuestDetails = z.infer<typeof guestSchema>;
export type GuestField = keyof GuestDetails;

export const reservationReceiptSchema = z.object({
  reference: z.string().regex(/^VO-\d{6,}$/),
});

export type ReservationReceipt = z.infer<typeof reservationReceiptSchema>;
