import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const subscriptions = sqliteTable("subscriptions", {
  id: text("id").primaryKey(), // string uuid-ish
  providerId: text("provider_id"), // nullable

  name: text("name").notNull(),
  description: text("description"), // nullable
  priceCents: integer("price_cents").notNull().default(0),

  color: text("color").notNull().default("#FFFFFF"),

  // Remind me day-of-month (1-31) or null => Never
  remindDay: integer("remind_day"),

  // icon_type: "url" | "ion"
  iconType: text("icon_type").notNull().default("ion"),
  iconValue: text("icon_value").notNull().default("pricetag-outline"),

  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export type SubscriptionRow = typeof subscriptions.$inferSelect;
export type SubscriptionInsert = typeof subscriptions.$inferInsert;
