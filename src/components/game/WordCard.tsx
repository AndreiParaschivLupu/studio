
"use client";

import { Card as GameCard, Role, Team } from "@/lib/game-types";
import { cn } from "@/lib/utils";
import { Check, ShieldAlert, User, Users } from "lucide-react";

interface WordCardProps {
  card: GameCard;
  role: Role;
  myTeam: Team;
  currentTurn: Team;
  onReveal: (id: number) => void;
  disabled?: boolean;
}

export function WordCard({ card, role, myTeam, currentTurn, onReveal, disabled }: WordCardProps) {
  const isSpymaster = role === 'spymaster';
  const isMyTurn = myTeam === currentTurn;
  
  const getTypeStyles = (type: GameCard['type'], isRevealed: boolean) => {
    if (isRevealed) {
      switch (type) {
        case 'red': return "bg-red-600 border-red-400 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]";
        case 'blue': return "bg-primary border-primary/50 text-white shadow-[0_0_15px_rgba(77,98,178,0.5)]";
        case 'neutral': return "bg-muted text-muted-foreground border-muted-foreground/20";
        case 'assassin': return "bg-black border-zinc-800 text-zinc-500 shadow-[0_0_20px_rgba(0,0,0,0.8)]";
      }
    }
    
    if (isSpymaster) {
      switch (type) {
        case 'red': return "border-red-600/50 bg-red-600/10 text-red-500/80";
        case 'blue': return "border-primary/50 bg-primary/10 text-primary/80";
        case 'neutral': return "border-muted bg-muted/5 text-muted-foreground/60";
        case 'assassin': return "border-zinc-800 bg-zinc-900 text-zinc-600";
      }
    }
    
    return "bg-card border-border hover:border-accent/50 hover:bg-card/80 text-foreground";
  };

  const Icon = () => {
    if (!card.revealed && !isSpymaster) return null;
    switch (card.type) {
      case 'red': return <Users className="w-4 h-4" />;
      case 'blue': return <Users className="w-4 h-4" />;
      case 'neutral': return <User className="w-4 h-4 opacity-30" />;
      case 'assassin': return <ShieldAlert className="w-4 h-4 text-red-600" />;
    }
  };

  return (
    <button
      onClick={() => !card.revealed && isMyTurn && !isSpymaster && onReveal(card.id)}
      disabled={disabled || card.revealed || isSpymaster || !isMyTurn}
      className={cn(
        "grid-card relative flex flex-col items-center justify-center p-4 h-24 md:h-32 rounded-xl border-2 font-bold text-center transition-all duration-300 overflow-hidden",
        getTypeStyles(card.type, card.revealed),
        !card.revealed && !isSpymaster && isMyTurn && "cursor-pointer group",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <span className="text-xs uppercase tracking-widest opacity-40 mb-1 flex items-center gap-1">
        <Icon />
      </span>
      <span className={cn(
        "text-sm md:text-base tracking-tight uppercase",
        card.revealed && "font-black"
      )}>
        {card.word}
      </span>
      
      {card.revealed && (
        <div className="absolute top-1 right-1">
          <Check className="w-3 h-3 opacity-50" />
        </div>
      )}

      {!card.revealed && !isSpymaster && isMyTurn && (
        <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </button>
  );
}
