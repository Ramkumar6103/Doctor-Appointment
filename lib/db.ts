import {drizzle} from "drizzle-orm/node-postgres";
import { Pool } from "pg"
import * as schema from "../drizzle/schema"
import { config } from "dotenv";

config({ path: ".env.local" });

const isProduction = process.env.NODE_ENV === "production";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
});

export const db = drizzle(pool, { schema });
export type DbInstance = typeof db;
