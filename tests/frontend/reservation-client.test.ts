import { afterEach, describe, expect, it, vi } from "vitest";
import { submitReservation } from "@/features/reservation/api/submit-reservation";
import type { Reservation } from "@/features/reservation/model/reservation";

const request: Reservation = {
  requestId: "919c844d-080b-4444-8bea-0b81165d0a5f",
  missionDate: "2031-05-17",
  cabinId: "zenith",
  fullName: "Demo Guest",
  email: "guest@example.com",
};

afterEach(() => vi.unstubAllGlobals());

describe("reservation API client", () => {
  it("surfaces the unsuccessful server response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    await expect(submitReservation(request)).rejects.toThrow("Could not save reservation.");
  });

  it("rejects an invalid response even when the server returns success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ reference: "broken" })));
    await expect(submitReservation(request)).rejects.toThrow();
  });
});
