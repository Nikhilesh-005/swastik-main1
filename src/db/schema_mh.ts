// src/db/schema_mh.ts
import { pgTable, uuid, text, varchar, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const mh_users = pgTable("mh_users", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  provider: varchar("provider", { length: 64 }).default("local"),
  provider_user_id: text("provider_user_id"),
  display_name: text("display_name"),
  created_at: timestamp("created_at").defaultNow(),
  last_seen: timestamp("last_seen").defaultNow(),
});

export const mh_posts = pgTable("mh_posts", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  user_id: uuid("user_id").references(() => mh_users.id, { onDelete: "set null" }),
  is_anonymous: boolean("is_anonymous").default(true),
  content: text("content").notNull(),
  enhanced_content: text("enhanced_content"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
  is_hidden: boolean("is_hidden").default(false),
  moderation_status: varchar("moderation_status", { length: 32 }).default("pending"),
});

export const mh_attachments = pgTable("mh_attachments", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  post_id: uuid("post_id").references(() => mh_posts.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  uploaded_at: timestamp("uploaded_at").defaultNow(),
});

export const mh_likes = pgTable("mh_likes", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  post_id: uuid("post_id").references(() => mh_posts.id, { onDelete: "cascade" }),
  user_id: uuid("user_id").references(() => mh_users.id, { onDelete: "cascade" }),
  created_at: timestamp("created_at").defaultNow(),
});

export const mh_comments = pgTable("mh_comments", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  post_id: uuid("post_id").references(() => mh_posts.id, { onDelete: "cascade" }),
  user_id: uuid("user_id").references(() => mh_users.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const mh_notifications = pgTable("mh_notifications", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  user_id: uuid("user_id").references(() => mh_users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }),
  payload: jsonb("payload"),
  is_read: boolean("is_read").default(false),
  created_at: timestamp("created_at").defaultNow(),
});
