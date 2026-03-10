
"use client";

import { Team, Clue } from "@/lib/game-types";
import { cn } from "@/lib/utils";
import { Timer, Trophy } from "lucide-react";

interface GameStatsProps {
  redScore: number;
  blueScore: number;
  currentTurn: Team;
  clue: Clue | null;
  winner: Team | null;
}

export function GameStats({ redScore, blueScore, currentTurn, clue, winner }: GameStatsProps) {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 mb-8">
      <div className="flex items-center justify-between">
        {/* Red Team Stats */}
        <div className={cn(
          "flex flex-col items-start p-4 rounded-2xl border-l-4 transition-all duration-500",
          currentTurn === 'red' ? "border-red-600 bg-red-600/10 shadow-[0_0_20px_rgba(220,38,38,0.1)]" : "border-transparent bg-muted/20"
        )}>
          <span className="text-xs font-bold text-red-500 uppercase tracking-widest mb-1">Red Team</span>
          <span className="text-3xl font-black">{redScore}</span>
        </div>

        {/* Turn Status */}
        <div className="flex flex-col items-center gap-2">
          {winner ? (
            <div className="flex flex-col items-center animate-bounce">
              <Trophy className={cn("w-8 h-8 mb-1", winner === 'red' ? 'text-red-500' : 'text-primary')} />
              <span className="text-xl font-black uppercase tracking-tighter">
                {winner.toUpperCase()} TEAM WINS
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 px-4 py-1 rounded-full bg-muted/30 border border-white/5">
                <Timer className="w-3 h-3 text-secondary" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Current Intelligence
                </span>
              </div>
              <div className={cn(
                "text-2xl font-black transition-colors duration-500 uppercase italic tracking-tighter",
                currentTurn === 'red' ? "text-red-500" : "text-primary"
              )}>
                {currentTurn}&apos;s Operation
              </div>
            </>
          )}
        </div>

        {/* Blue Team Stats */}
        <div className={cn(
          "flex flex-col items-end p-4 rounded-2xl border-r-4 transition-all duration-500",
          currentTurn === 'blue' ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(77,98,178,0.1)]" : "border-transparent bg-muted/20"
        )}>
          <span className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Blue Team</span>
          <span className="text-3xl font-black">{blueScore}</span>
        </div>
      </div>

      {/* Clue Display */}
      {!winner && clue && (
        <div className="flex items-center justify-center gap-4 bg-card/50 backdrop-blur-sm border border-white/5 p-6 rounded-3xl animate-in fade-in slide-in-from-bottom-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Intercepted Clue</span>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-black tracking-tighter text-secondary">{clue.word.toUpperCase()}</span>
              <span className="text-2xl font-bold bg-secondary/20 text-secondary px-3 py-1 rounded-lg">{clue.count}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
