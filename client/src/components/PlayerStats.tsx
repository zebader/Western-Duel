import { Heart, Disc } from "lucide-react";
import { motion } from "framer-motion";

interface PlayerStatsProps {
  name: string;
  lives: number;
  ammo: number;
  isComputer?: boolean;
  isShieldBreakerReady?: boolean;
  avatarUrl?: string;
}

export function PlayerStats({ 
  name, 
  lives, 
  ammo, 
  isComputer, 
  isShieldBreakerReady,
  avatarUrl 
}: PlayerStatsProps) {
  return (
    <div className={`flex flex-col ${isComputer ? 'items-end' : 'items-start'} gap-2 w-full max-w-[200px]`}>
      <div className={`flex items-center gap-4 ${isComputer ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar Frame */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-[#5C4033] overflow-hidden bg-sepia-200">
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className="w-full h-full object-cover sepia" />
            ) : (
              <div className="w-full h-full bg-[#8B7355] flex items-center justify-center text-[#FDFBF7] font-bold text-2xl">
                {name[0]}
              </div>
            )}
          </div>
          {isShieldBreakerReady && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -bottom-2 -right-2 bg-yellow-600 text-white text-xs px-2 py-1 rounded-full border-2 border-white shadow-lg font-bold"
            >
              CRIT
            </motion.div>
          )}
        </div>
        
        <div className={`flex flex-col ${isComputer ? 'items-end' : 'items-start'}`}>
          <h3 className="font-display text-xl text-primary">{name}</h3>
          
          {/* Lives */}
          <div className="flex gap-1 mt-1">
            {[1, 2, 3].map((i) => (
              <Heart 
                key={i} 
                className={`w-5 h-5 transition-colors duration-300 ${i <= lives ? 'fill-red-700 text-red-800' : 'text-gray-400 fill-transparent'}`} 
              />
            ))}
          </div>

          {/* Ammo */}
          <div className="flex gap-1 mt-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div 
                key={i}
                className={`w-2 h-4 rounded-sm border border-gray-600 transition-colors duration-300 ${i < ammo ? 'bg-yellow-600' : 'bg-transparent'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
