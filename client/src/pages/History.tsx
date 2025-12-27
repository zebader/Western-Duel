import { useGames } from "@/hooks/use-games";
import { Link } from "wouter";
import { ArrowLeft, Trophy, Skull } from "lucide-react";
import { format } from "date-fns";

export default function History() {
  const { data: games, isLoading } = useGames();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <button className="p-2 rounded-full border-2 border-[#5C4033] text-[#5C4033] hover:bg-[#5C4033] hover:text-[#FDFBF7] transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
          </Link>
          <h1 className="text-3xl md:text-4xl font-display text-[#5C4033]">Duel Records</h1>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-[#5C4033]/10 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : games?.length === 0 ? (
          <div className="vintage-card p-12 text-center rounded-xl">
            <p className="text-[#5C4033] font-serif text-lg">No duels recorded yet, partner.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {games?.map((game) => (
              <div 
                key={game.id} 
                className="vintage-card p-4 rounded-xl flex items-center justify-between hover:translate-x-1 transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                    game.winner === 'user' 
                      ? 'bg-yellow-100 border-yellow-600 text-yellow-700' 
                      : 'bg-gray-100 border-gray-600 text-gray-700'
                  }`}>
                    {game.winner === 'user' ? <Trophy className="w-6 h-6" /> : <Skull className="w-6 h-6" />}
                  </div>
                  
                  <div>
                    <h3 className="font-display text-lg text-[#5C4033]">
                      {game.winner === 'user' ? 'Victory' : 'Defeat'}
                    </h3>
                    <p className="text-sm text-muted-foreground font-serif">
                      {game.createdAt ? format(new Date(game.createdAt), 'MMM d, yyyy • h:mm a') : 'Unknown Date'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Rounds</div>
                  <div className="font-display text-xl">{game.roundsPlayed}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
