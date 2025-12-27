import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Crosshair, RefreshCw, Trophy, Skull } from "lucide-react";
import confetti from "canvas-confetti";
import { useCreateGameResult } from "@/hooks/use-games";
import { ActionCard } from "@/components/ActionCard";
import { PlayerStats } from "@/components/PlayerStats";

// Constants
const MAX_AMMO = 6;
const MAX_LIVES = 3;
const TURN_DURATION = 3; // seconds
const REQUIRED_RELOADS_FOR_BREAK = 3;

type ActionType = "shoot" | "shield" | "reload" | null;

interface PlayerState {
  lives: number;
  ammo: number;
  consecutiveReloads: number;
  lastAction: ActionType;
}

const INITIAL_STATE: PlayerState = {
  lives: MAX_LIVES,
  ammo: 1, // Start with 1 bullet
  consecutiveReloads: 0,
  lastAction: null,
};

export default function Game() {
  const [, setLocation] = useLocation();
  const createResult = useCreateGameResult();

  // Game State
  const [player, setPlayer] = useState<PlayerState>({ ...INITIAL_STATE });
  const [computer, setComputer] = useState<PlayerState>({ ...INITIAL_STATE });
  const [round, setRound] = useState(1);
  const [timer, setTimer] = useState(TURN_DURATION);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">("playing");
  const [playerSelection, setPlayerSelection] = useState<ActionType>(null);
  const [roundMessage, setRoundMessage] = useState("");

  // Timer Effect
  useEffect(() => {
    if (gameStatus !== "playing" || isProcessing) return;

    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    } else {
      // Time's up! Auto-resolve turn
      handleTurnResolution();
    }
  }, [timer, gameStatus, isProcessing]);

  // Handle Game Over
  useEffect(() => {
    if (player.lives <= 0) {
      setGameStatus("lost");
      saveGame("computer");
    } else if (computer.lives <= 0) {
      setGameStatus("won");
      confetti({ particleCount: 150, spread: 60 });
      saveGame("user");
    }
  }, [player.lives, computer.lives]);

  const saveGame = (winner: "user" | "computer") => {
    createResult.mutate({
      winner,
      playerLivesRemaining: Math.max(0, player.lives),
      computerLivesRemaining: Math.max(0, computer.lives),
      roundsPlayed: round,
    });
  };

  const getComputerAction = (computerState: PlayerState, playerState: PlayerState): ActionType => {
    // Smart-ish AI
    const options: ActionType[] = [];
    
    // Always can reload
    options.push("reload");
    
    // Can shoot if has ammo
    if (computerState.ammo > 0) {
      options.push("shoot");
      // Higher chance to shoot if player has no ammo (defenseless)
      if (playerState.ammo === 0) options.push("shoot", "shoot");
    }
    
    // Can shield if player likely to shoot
    if (playerState.ammo > 0) {
      options.push("shield");
    }

    // Shield breaker logic: if AI has shield breaker, prioritizing shooting
    if (computerState.consecutiveReloads >= REQUIRED_RELOADS_FOR_BREAK && computerState.ammo > 0) {
      return "shoot";
    }

    const random = Math.floor(Math.random() * options.length);
    return options[random];
  };

  const handleTurnResolution = async () => {
    setIsProcessing(true);

    // 1. Determine actions
    // If player didn't select, default to reload (safest) or random? Let's say Reload if < MAX, else Shield.
    const finalPlayerAction = playerSelection || "reload";
    const finalComputerAction = getComputerAction(computer, player);

    // Update 'lastAction' for UI
    setPlayer(p => ({ ...p, lastAction: finalPlayerAction }));
    setComputer(c => ({ ...c, lastAction: finalComputerAction }));

    // Small delay for tension
    await new Promise(r => setTimeout(r, 1000));

    // 2. Resolve logic
    let pLives = player.lives;
    let cLives = computer.lives;
    let pAmmo = player.ammo;
    let cAmmo = computer.ammo;
    let pReloads = player.consecutiveReloads;
    let cReloads = computer.consecutiveReloads;
    let msg = "";

    const pShieldBreaker = pReloads >= REQUIRED_RELOADS_FOR_BREAK;
    const cShieldBreaker = cReloads >= REQUIRED_RELOADS_FOR_BREAK;

    // --- PLAYER RESOLUTION ---
    if (finalPlayerAction === "shoot") {
      pAmmo--;
      pReloads = 0; // Reset streak
      if (finalComputerAction === "shoot") {
        // Both shoot, both hit (unless one dies first? Simultaneous is fair)
        cLives--;
        msg += "You shot! ";
      } else if (finalComputerAction === "reload") {
        cLives--;
        msg += "You hit them while reloading! ";
      } else if (finalComputerAction === "shield") {
        if (pShieldBreaker) {
          cLives--;
          msg += "CRITICAL HIT! Your shield breaker smashed their defense! ";
        } else {
          msg += "Blocked by their shield. ";
        }
      }
    } else if (finalPlayerAction === "reload") {
      if (pAmmo < MAX_AMMO) pAmmo++;
      pReloads++;
      msg += "You reloaded. ";
    } else if (finalPlayerAction === "shield") {
      pReloads = 0;
      msg += "You shielded. ";
    }

    // --- COMPUTER RESOLUTION ---
    if (finalComputerAction === "shoot") {
      cAmmo--;
      cReloads = 0;
      if (finalPlayerAction === "shoot") {
        pLives--;
        msg += "They shot you too! ";
      } else if (finalPlayerAction === "reload") {
        pLives--;
        msg += "They caught you reloading! ";
      } else if (finalPlayerAction === "shield") {
        if (cShieldBreaker) {
          pLives--;
          msg += "OUCH! Their shield breaker crushed your defense! ";
        } else {
          msg += "You blocked their shot! ";
        }
      }
    } else if (finalComputerAction === "reload") {
      if (cAmmo < MAX_AMMO) cAmmo++;
      cReloads++;
      msg += "They reloaded. ";
    } else if (finalComputerAction === "shield") {
      cReloads = 0;
      msg += "They shielded. ";
    }

    // Update state
    setPlayer({ 
      lives: pLives, 
      ammo: Math.max(0, pAmmo), 
      consecutiveReloads: pReloads, 
      lastAction: finalPlayerAction 
    });
    
    setComputer({ 
      lives: cLives, 
      ammo: Math.max(0, cAmmo), 
      consecutiveReloads: cReloads, 
      lastAction: finalComputerAction 
    });

    setRoundMessage(msg);

    // Prepare next round
    if (pLives > 0 && cLives > 0) {
      setTimeout(() => {
        setRound(r => r + 1);
        setTimer(TURN_DURATION);
        setPlayerSelection(null);
        setPlayer(p => ({ ...p, lastAction: null }));
        setComputer(c => ({ ...c, lastAction: null }));
        setIsProcessing(false);
        setRoundMessage("");
      }, 2500); // 2.5s to read what happened
    }
  };

  const handleActionSelect = (action: ActionType) => {
    if (gameStatus !== "playing" || isProcessing) return;
    setPlayerSelection(action);
  };

  if (gameStatus !== "playing") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <div className="vintage-card p-8 max-w-md w-full rounded-2xl flex flex-col items-center">
          {gameStatus === "won" ? (
            <Trophy className="w-24 h-24 text-yellow-600 mb-4" />
          ) : (
            <Skull className="w-24 h-24 text-gray-800 mb-4" />
          )}
          
          <h1 className="text-4xl mb-2">{gameStatus === "won" ? "VICTORY" : "DEFEAT"}</h1>
          <p className="text-muted-foreground mb-8 font-serif text-lg">
            {gameStatus === "won" 
              ? "You're the fastest gun in the west." 
              : "You've gone to the great gig in the sky."}
          </p>

          <div className="grid grid-cols-2 gap-8 w-full mb-8 border-t border-b border-[#5C4033]/20 py-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-widest">Rounds</p>
              <p className="text-3xl font-display">{round}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-widest">Lives Left</p>
              <p className="text-3xl font-display">{Math.max(0, player.lives)}</p>
            </div>
          </div>
          
          <button 
            onClick={() => window.location.reload()}
            className="vintage-button w-full py-4 text-xl font-display uppercase tracking-wider rounded-lg"
          >
            Play Again
          </button>
          
          <button 
            onClick={() => setLocation("/")}
            className="mt-4 text-[#5C4033] hover:underline font-serif"
          >
            Return to Saloon
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto relative overflow-hidden shadow-2xl">
      {/* Top Bar - Computer Stats */}
      <div className="p-4 bg-[#FDFBF7] border-b-2 border-[#8B7355] z-10">
        <PlayerStats 
          name="The Kid" 
          lives={computer.lives} 
          ammo={computer.ammo} 
          isComputer 
          isShieldBreakerReady={computer.consecutiveReloads >= REQUIRED_RELOADS_FOR_BREAK}
        />
      </div>

      {/* Game Arena */}
      <div className="flex-1 relative flex flex-col items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')]">
        
        {/* Messages / Timer */}
        <div className="absolute top-8 left-0 right-0 text-center z-20">
          {!isProcessing ? (
             <div className="flex flex-col items-center">
               <span className="text-sm uppercase tracking-[0.2em] text-[#5C4033]/60 font-bold mb-2">Round {round}</span>
               <div key={timer} className="text-6xl font-display text-[#5C4033] animate-pulse">
                 {timer}
               </div>
               <p className="text-sm text-[#5C4033]/60 mt-2 font-serif italic">Make your move...</p>
             </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#2A1810] text-[#FDFBF7] px-6 py-3 rounded-lg shadow-xl border border-[#8B7355]"
            >
              <p className="text-lg font-serif text-center">{roundMessage}</p>
            </motion.div>
          )}
        </div>

        {/* Action Visualization */}
        <div className="flex justify-between w-full items-center mt-12 px-4 h-32">
          {/* Player Last Action */}
          <AnimatePresence mode="wait">
            {player.lastAction && (
              <motion.div 
                key="p-action"
                initial={{ opacity: 0, x: -50, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-20 h-20 rounded-full bg-[#8B7355] flex items-center justify-center text-white border-4 border-[#FDFBF7] shadow-lg">
                   {player.lastAction === 'shoot' && <Crosshair className="w-10 h-10" />}
                   {player.lastAction === 'shield' && <Shield className="w-10 h-10" />}
                   {player.lastAction === 'reload' && <RefreshCw className="w-10 h-10" />}
                </div>
                <span className="font-display text-sm uppercase bg-[#FDFBF7] px-2 py-1 rounded border border-[#8B7355]">You</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* VS */}
          {isProcessing && (
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1.5, rotate: 360 }}
              className="font-display text-4xl text-[#5C4033] opacity-50"
            >
              VS
            </motion.div>
          )}

          {/* Computer Last Action */}
          <AnimatePresence mode="wait">
            {computer.lastAction && (
              <motion.div 
                key="c-action"
                initial={{ opacity: 0, x: 50, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-20 h-20 rounded-full bg-[#2A1810] flex items-center justify-center text-white border-4 border-[#FDFBF7] shadow-lg">
                   {computer.lastAction === 'shoot' && <Crosshair className="w-10 h-10" />}
                   {computer.lastAction === 'shield' && <Shield className="w-10 h-10" />}
                   {computer.lastAction === 'reload' && <RefreshCw className="w-10 h-10" />}
                </div>
                <span className="font-display text-sm uppercase bg-[#FDFBF7] px-2 py-1 rounded border border-[#2A1810]">Enemy</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-[#FDFBF7] border-t-2 border-[#8B7355] p-6 pb-8">
        {/* Player Stats Bar */}
        <div className="mb-6 flex justify-between items-end border-b border-[#5C4033]/20 pb-4">
          <PlayerStats 
            name="Stranger" 
            lives={player.lives} 
            ammo={player.ammo}
            isShieldBreakerReady={player.consecutiveReloads >= REQUIRED_RELOADS_FOR_BREAK} 
          />
        </div>

        {/* Buttons Grid */}
        <div className="grid grid-cols-3 gap-4">
          <ActionCard 
            icon={Crosshair} 
            label="Shoot" 
            color="destructive"
            onClick={() => handleActionSelect("shoot")}
            disabled={isProcessing || player.ammo <= 0}
            selected={playerSelection === "shoot"}
          />
          <ActionCard 
            icon={Shield} 
            label="Shield" 
            color="primary"
            onClick={() => handleActionSelect("shield")}
            disabled={isProcessing}
            selected={playerSelection === "shield"}
          />
          <ActionCard 
            icon={RefreshCw} 
            label="Reload" 
            color="accent"
            onClick={() => handleActionSelect("reload")}
            disabled={isProcessing || player.ammo >= MAX_AMMO}
            selected={playerSelection === "reload"}
          />
        </div>
      </div>
    </div>
  );
}
