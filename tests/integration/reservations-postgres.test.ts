import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/reservations/route";

vi.mock("server-only", () => ({}));

const database = process.env.TEST_DATABASE_URL;
const endpoint = "http://localhost/api/reservations";

describe.skipIf(!database)("reservation persistence in PostgreSQL", () => {
  const schema = `veyra_test_${randomUUID().replaceAll("-", "")}`;
  const client = new Client({ connectionString: database });
  let connected = false;
  let schemaCreated = false;

  beforeAll(async () => {
    if (!database) throw new Error("Set TEST_DATABASE_URL to a disposable PostgreSQL database.");
    await client.connect();
    connected = true;
    await client.query(`CREATE SCHEMA ${schema}`);
    schemaCreated = true;
    await client.query(`SET search_path TO ${schema}`);
    const migration = await readFile(new URL("../../db/001_reservations.sql", import.meta.url), "utf8");
    await client.query(migration);

    const isolatedUrl = new URL(database);
    isolatedUrl.searchParams.set("options", `-csearch_path=${schema}`);
    vi.stubEnv("DATABASE_URL", isolatedUrl.toString());
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    if (!connected) return;
    try {
      if (schemaCreated) await client.query(`DROP SCHEMA ${schema} CASCADE`);
    } finally {
      await client.end();
    }
  });

  it("writes one row for concurrent retries and rejects a conflicting reuse", async () => {
    const reservation = {
      requestId: randomUUID(),
      missionDate: "2031-05-17",
      cabinId: "zenith",
      fullName: "Database Test",
      email: "db-test@example.com",
    };
    const submit = (details: typeof reservation) => POST(new Request(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(details),
    }));

    const attempts = await Promise.all([submit(reservation), submit(reservation), submit(reservation)]);
    expect(attempts.map(({ status }) => status)).toEqual([200, 200, 200]);
    const receipts = await Promise.all(attempts.map((response) => response.json()));
    expect(receipts).toEqual(Array.from({ length: 3 }, () => ({ reference: "VO-000001" })));
    expect((await submit({ ...reservation, cabinId: "horizon" })).status).toBe(409);

    const rows = await client.query("SELECT cabin_id, email FROM reservations WHERE request_id = $1", [reservation.requestId]);
    expect(rows.rows).toEqual([{ cabin_id: "zenith", email: "db-test@example.com" }]);
  });
});
