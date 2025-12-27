import { Link } from "wouter";
import { motion } from "framer-motion";
import { Gamepad2, ScrollText } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full vintage-card p-8 rounded-2xl text-center space-y-8 relative overflow-hidden">
        
        {/* Decorative corner flourishes */}
        <div className="absolute top-2 left-2 w-16 h-16 border-t-4 border-l-4 border-[#8B7355] opacity-50 rounded-tl-xl" />
        <div className="absolute top-2 right-2 w-16 h-16 border-t-4 border-r-4 border-[#8B7355] opacity-50 rounded-tr-xl" />
        <div className="absolute bottom-2 left-2 w-16 h-16 border-b-4 border-l-4 border-[#8B7355] opacity-50 rounded-bl-xl" />
        <div className="absolute bottom-2 right-2 w-16 h-16 border-b-4 border-r-4 border-[#8B7355] opacity-50 rounded-br-xl" />

        <div className="space-y-2">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-24 h-24 bg-[#5C4033] rounded-full mx-auto flex items-center justify-center shadow-lg mb-6 border-4 border-[#FDFBF7]"
          >
            <Gamepad2 className="w-12 h-12 text-[#FDFBF7]" />
          </motion.div>
          <h1 className="text-5xl font-display text-[#5C4033] leading-tight">
            GUNSMOKE
            <br />
            <span className="text-2xl text-[#8B7355]">DUEL</span>
          </h1>
          <p className="text-muted-foreground font-serif italic">
            "There's only room for one of us in this town."
          </p>
        </div>

        <div className="space-y-4 pt-4">
          <Link href="/game" className="block w-full">
            <button className="vintage-button w-full py-4 text-xl font-display uppercase tracking-widest rounded-lg flex items-center justify-center gap-3">
              <CrosshairIcon className="w-6 h-6" />
              Start Duel
            </button>
          </Link>

          <Link href="/history" className="block w-full">
            <button className="w-full py-3 text-[#5C4033] font-serif border-2 border-[#5C4033]/20 rounded-lg hover:bg-[#5C4033]/5 transition-colors flex items-center justify-center gap-2">
              <ScrollText className="w-5 h-5" />
              View History
            </button>
          </Link>
        </div>

        <div className="pt-8 text-xs text-muted-foreground font-serif border-t border-[#5C4033]/10">
          <p>3 Seconds per Turn • 3 Lives • 6 Bullets</p>
        </div>
      </div>
    </div>
  );
}

function CrosshairIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="22" y1="12" x2="18" y2="12" />
      <line x1="6" y1="12" x2="2" y2="12" />
      <line x1="12" y1="6" x2="12" y2="2" />
      <line x1="12" y1="22" x2="12" y2="18" />
    </svg>
  );
}
