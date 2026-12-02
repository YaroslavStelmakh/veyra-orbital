import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/reservations/route";
import { saveReservation } from "@/features/reservation/server/reservation-store";

vi.mock("@/features/reservation/server/reservation-store", () => ({ saveReservation: vi.fn() }));

const save = vi.mocked(saveReservation);
const endpoint = "http://localhost/api/reservations";
const json = { "content-type": "application/json" };
const payload = {
  requestId: "919c844d-080b-4444-8bea-0b81165d0a5f",
  missionDate: "2031-05-17",
  cabinId: "zenith",
  fullName: "Demo Guest",
  email: "guest@example.com",
};

function request(body?: BodyInit, headers: HeadersInit = json) {
  return new Request(endpoint, { method: "POST", body, headers });
}

beforeEach(() => { save.mockReset(); });

describe("POST /api/reservations", () => {
  it("validates, normalizes and saves the reservation", async () => {
    save.mockResolvedValue({ reference: "VO-000012" });
    const response = await POST(request(JSON.stringify({ ...payload, fullName: " Demo Guest " }), {
      "content-type": "Application/JSON; charset=utf-8",
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ reference: "VO-000012" });
    expect(save).toHaveBeenCalledWith(payload);
  });

  it.each([
    ["missing body", undefined, json, 400],
    ["bad JSON", "{", json, 400],
    ["wrong media type", "x", { "content-type": "text/plain" }, 415],
    ["oversize content length", "{}", { ...json, "content-length": "4097" }, 413],
    ["oversize body", "x".repeat(4097), json, 413],
    ["bad date", JSON.stringify({ ...payload, missionDate: "2031-01-01" }), json, 422],
    ["bad cabin", JSON.stringify({ ...payload, cabinId: "invalid" }), json, 422],
    ["bad email", JSON.stringify({ ...payload, email: "guest" }), json, 422],
    ["extra field", JSON.stringify({ ...payload, price: 0 }), json, 422],
  ] as const)("rejects %s without calling the database", async (_label, body, headers, status) => {
    expect((await POST(request(body, headers))).status).toBe(status);
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects malformed UTF-8", async () => {
    expect((await POST(request(new Uint8Array([0xc3, 0x28])))).status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects oversized streams even if cancelling the stream fails", async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(4_097));
      },
      cancel() {
        return Promise.reject(new Error("Stream already disconnected"));
      },
    });
    const options: RequestInit & { duplex: "half" } = { method: "POST", body, headers: json, duplex: "half" };
    expect((await POST(new Request(endpoint, options))).status).toBe(413);
    expect(save).not.toHaveBeenCalled();
  });

  it("returns 409 for a request ID reused with changed details", async () => {
    save.mockResolvedValue(null);
    expect((await POST(request(JSON.stringify(payload)))).status).toBe(409);
  });

  it("returns a retryable 503 when PostgreSQL is unavailable", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      save.mockRejectedValue(new Error("Connection refused"));
      const response = await POST(request(JSON.stringify(payload)));
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ error: "Reservations are temporarily unavailable." });
      expect(log).toHaveBeenCalledWith("Could not save reservation to PostgreSQL.");
    } finally {
      log.mockRestore();
    }
  });
});
