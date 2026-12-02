import { reservationSchema } from "@/features/reservation/model/reservation";
import { saveReservation } from "@/features/reservation/server/reservation-store";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 4_096;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") {
    return Response.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return Response.json({ error: "The request is too large." }, { status: 413 });
  }

  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "The request is empty." }, { status: 400 });

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  let data: unknown;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return Response.json({ error: "The request is too large." }, { status: 413 });
      }
      body += decoder.decode(value, { stream: true });
    }
    data = JSON.parse(body + decoder.decode());
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  } finally {
    reader.releaseLock();
  }

  const parsed = reservationSchema.safeParse(data);
  if (!parsed.success) {
    return Response.json({ error: "Check the mission date, cabin and guest details." }, { status: 422 });
  }

  try {
    const receipt = await saveReservation(parsed.data);
    if (!receipt) return Response.json({ error: "This request ID is already in use." }, { status: 409 });
    return Response.json(receipt, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Could not save reservation to PostgreSQL.");
    return Response.json({ error: "Reservations are temporarily unavailable." }, { status: 503 });
  }
}
