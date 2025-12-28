import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

export const gameResults = pgTable("game_results", {
  id: serial("id").primaryKey(),
  winner: text("winner").notNull(), // "user" or "computer"
  playerLivesRemaining: integer("player_lives_remaining").notNull(),
  computerLivesRemaining: integer("computer_lives_remaining").notNull(),
  roundsPlayed: integer("rounds_played").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lobbies = pgTable("lobbies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  hostId: text("host_id").notNull(),
  playerId: text("player_id"),
  status: text("status").notNull().default("waiting"), // "waiting", "playing", "finished"
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGameResultSchema = createInsertSchema(gameResults).omit({ id: true, createdAt: true });
export const insertLobbySchema = createInsertSchema(lobbies).omit({ id: true, createdAt: true });

export type GameResult = typeof gameResults.$inferSelect;
export type InsertGameResult = z.infer<typeof insertGameResultSchema>;
export type Lobby = typeof lobbies.$inferSelect;
export type InsertLobby = z.infer<typeof insertLobbySchema>;
