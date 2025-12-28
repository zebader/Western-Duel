import { z } from 'zod';
import { insertGameResultSchema, gameResults } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  games: {
    list: {
      method: 'GET' as const,
      path: '/api/games',
      responses: {
        200: z.array(z.custom<typeof gameResults.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/games',
      input: insertGameResultSchema,
      responses: {
        201: z.custom<typeof gameResults.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  lobbies: {
    list: {
      method: 'GET' as const,
      path: '/api/lobbies',
      responses: {
        200: z.array(z.custom<typeof lobbies.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/lobbies',
      input: insertLobbySchema,
      responses: {
        201: z.custom<typeof lobbies.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export const ws = {
  // Client sends these
  send: {
    joinLobby: z.object({ lobbyId: z.string(), playerName: z.string() }),
    gameAction: z.object({ action: z.enum(['shoot', 'shield', 'reload']) }),
  },
  // Server broadcasts these
  receive: {
    lobbyUpdate: z.object({ lobby: z.custom<typeof lobbies.$inferSelect>() }),
    gameState: z.object({ 
      player1: z.any(), 
      player2: z.any(), 
      timer: z.number(),
      roundResult: z.string().optional()
    }),
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
