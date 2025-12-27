import { db } from "./db";
import {
  gameResults,
  type InsertGameResult,
  type GameResult
} from "@shared/schema";

export interface IStorage {
  getGameResults(): Promise<GameResult[]>;
  createGameResult(result: InsertGameResult): Promise<GameResult>;
}

export class DatabaseStorage implements IStorage {
  async getGameResults(): Promise<GameResult[]> {
    return await db.select().from(gameResults).orderBy(gameResults.createdAt);
  }

  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    const [newResult] = await db.insert(gameResults).values(result).returning();
    return newResult;
  }
}

export const storage = new DatabaseStorage();
