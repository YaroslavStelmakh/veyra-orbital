import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Reservation } from "@/features/reservation/model/reservation";

const { poolCreated, query, on } = vi.hoisted(() => ({
  poolCreated: vi.fn(),
  query: vi.fn(),
  on: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("pg", () => ({
  Pool: class {
    query = query;
    on = on;
    constructor(options: unknown) {
      poolCreated(options);
    }
  },
}));

const reservation: Reservation = {
  requestId: "919c844d-080b-4444-8bea-0b81165d0a5f",
  missionDate: "2031-05-17",
  cabinId: "zenith",
  fullName: "Demo Guest",
  email: "guest@example.com",
};

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.stubEnv("DATABASE_URL", "postgresql://localhost/veyra_test");
});

afterEach(() => vi.unstubAllEnvs());

describe("reservation store", () => {
  it("uses parameterized SQL, returns the receipt, and reuses its pool", async () => {
    query.mockResolvedValue({ rows: [{ confirmation_number: "9" }] });
    const { saveReservation } = await import("@/features/reservation/server/reservation-store");
    await expect(saveReservation(reservation)).resolves.toEqual({ reference: "VO-000009" });
    await expect(saveReservation(reservation)).resolves.toEqual({ reference: "VO-000009" });
    expect(poolCreated).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("ON CONFLICT (request_id) DO NOTHING"),
      [reservation.requestId, reservation.missionDate, reservation.cabinId, reservation.fullName, reservation.email],
    );
  });

  it.each([
    [{ confirmation_number: "287" }, { reference: "VO-000287" }],
    [undefined, null],
  ])("resolves an existing ID only when the original data matches", async (existing, receipt) => {
    query.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: existing ? [existing] : [] });
    const { saveReservation } = await import("@/features/reservation/server/reservation-store");
    await expect(saveReservation(reservation)).resolves.toEqual(receipt);
    expect(query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("AND full_name = $4 AND email = $5"),
      expect.arrayContaining([reservation.requestId, reservation.email]),
    );
  });

  it("fails before opening a connection when database configuration is missing", async () => {
    vi.stubEnv("DATABASE_URL", undefined);
    const { saveReservation } = await import("@/features/reservation/server/reservation-store");
    await expect(saveReservation(reservation)).rejects.toThrow("DATABASE_URL is missing");
    expect(poolCreated).not.toHaveBeenCalled();
  });

  it("reports unexpected errors on idle connections", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    query.mockResolvedValue({ rows: [{ confirmation_number: "22" }] });
    try {
      const { saveReservation } = await import("@/features/reservation/server/reservation-store");
      await saveReservation(reservation);
      const onError = on.mock.calls[0]?.[1] as () => void;
      onError();
      expect(log).toHaveBeenCalledWith("Idle reservation database connection failed.");
    } finally {
      log.mockRestore();
    }
  });
});
