import { text, pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";
export const profiles = pgTable("twinfy_profiles", {
  id: uuid().primaryKey(),
  data: jsonb().notNull(),
  updated: timestamp().defaultNow(),
});
export const media = pgTable("twinfy_media", {
  id: uuid().primaryKey(),
  owner: uuid().notNull(),
  data: jsonb().notNull(),
  created: timestamp().defaultNow(),
});
export const social = pgTable("twinfy_social", {
  id: text().primaryKey(),
  post: text().notNull(),
  actor: uuid().notNull(),
  kind: text().notNull(),
  parent: text(),
  body: text().notNull(),
  name: text().notNull(),
  created: timestamp().defaultNow().notNull(),
});
