import { pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";
export const profiles = pgTable("twinfy_profiles", {
  id: uuid().primaryKey(),
  data: jsonb().notNull(),
  updated: timestamp().defaultNow(),
});
