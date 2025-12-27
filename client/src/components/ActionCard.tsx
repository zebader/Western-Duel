import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionCardProps {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  color?: "primary" | "destructive" | "accent";
}

export function ActionCard({ 
  icon: Icon, 
  label, 
  onClick, 
  disabled, 
  selected,
  color = "primary" 
}: ActionCardProps) {
  
  const colorStyles = {
    primary: "border-primary text-primary hover:bg-primary/10",
    destructive: "border-destructive text-destructive hover:bg-destructive/10",
    accent: "border-accent text-accent hover:bg-accent/10",
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex flex-col items-center justify-center p-4 rounded-xl border-4 transition-colors w-full aspect-square bg-[#FDFBF7]",
        colorStyles[color],
        selected && "bg-primary/20 ring-4 ring-primary/30",
        disabled && "opacity-50 grayscale cursor-not-allowed",
        "shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
      )}
    >
      <Icon className="w-12 h-12 mb-2" strokeWidth={1.5} />
      <span className="font-display text-lg tracking-wider uppercase">{label}</span>
    </motion.button>
  );
}
