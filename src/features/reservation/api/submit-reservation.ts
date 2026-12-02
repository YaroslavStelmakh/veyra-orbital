import { reservationReceiptSchema, type Reservation, type ReservationReceipt } from "../model/reservation";

const SUBMISSION_TIMEOUT_MS = 12_000;

export async function submitReservation(reservation: Reservation): Promise<ReservationReceipt | "conflict"> {
  const response = await fetch("/api/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reservation),
    signal: AbortSignal.timeout(SUBMISSION_TIMEOUT_MS),
  });

  if (response.status === 409) return "conflict";
  if (!response.ok) throw new Error("Could not save reservation.");
  return reservationReceiptSchema.parse(await response.json());
}
