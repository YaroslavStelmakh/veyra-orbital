import "server-only";
import { Pool } from "pg";
import type { Reservation, ReservationReceipt } from "../model/reservation";

const DATABASE_TIMEOUT_MS = 5_000;
const REFERENCE_LENGTH = 6;

let pool: Pool | undefined;

function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing.");

  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 4,
      connectionTimeoutMillis: DATABASE_TIMEOUT_MS,
      statement_timeout: DATABASE_TIMEOUT_MS,
      idleTimeoutMillis: 15_000,
    });
    pool.on("error", () => console.error("Idle reservation database connection failed."));
  }

  return pool;
}

export async function saveReservation(reservation: Reservation): Promise<ReservationReceipt | null> {
  const { requestId, missionDate, cabinId, fullName, email } = reservation;
  const values = [requestId, missionDate, cabinId, fullName, email];
  const database = getPool();
  const inserted = await database.query<{ confirmation_number: string }>(
    `INSERT INTO reservations (request_id, mission_date, cabin_id, full_name, email)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (request_id) DO NOTHING
     RETURNING confirmation_number`,
    values,
  );

  const existing = inserted.rows[0] ?? (await database.query<{ confirmation_number: string }>(
    `SELECT confirmation_number FROM reservations
     WHERE request_id = $1 AND mission_date = $2 AND cabin_id = $3
       AND full_name = $4 AND email = $5`,
    values,
  )).rows[0];

  return existing
    ? { reference: `VO-${existing.confirmation_number.padStart(REFERENCE_LENGTH, "0")}` }
    : null;
}
