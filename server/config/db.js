import pg from "pg";
import { env } from '../utils/env.js';

const db = new pg.Pool({
  connectionString: env.DATABASE_URL,
});

db.on("error", (err) => {
  console.error("Unexpected error connection with PostgreSQL server:", err);
});

export default db;
