import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertGameResult } from "@shared/routes";

export function useGames() {
  return useQuery({
    queryKey: [api.games.list.path],
    queryFn: async () => {
      const res = await fetch(api.games.list.path);
      if (!res.ok) throw new Error("Failed to fetch games history");
      return api.games.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateGameResult() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertGameResult) => {
      const res = await fetch(api.games.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save game result");
      return api.games.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.games.list.path] });
    },
  });
}
