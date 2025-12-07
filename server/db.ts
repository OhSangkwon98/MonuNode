import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "@shared/schema";

// Hardcoded based on user request - in production, use environment variables
export const poolConnection = mysql.createPool({
  host: "1.234.38.59",
  port: 3306,
  user: "monug",
  password: "monug",
  database: "monug",
});

export const db = drizzle(poolConnection, { schema, mode: "default" });
