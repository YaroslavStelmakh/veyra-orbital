import { readFile } from "node:fs/promises";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL before running the migration.");

const sql = await readFile(new URL("../db/001_reservations.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString, connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  await client.query(sql);
  console.log("Reservation schema is ready.");
} finally {
  await client.end();
}
