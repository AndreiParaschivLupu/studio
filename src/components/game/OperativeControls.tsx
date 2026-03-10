
"use client";

import { Button } from "@/components/ui/button";
import { Team } from "@/lib/game-types";
import { LogOut } from "lucide-react";

interface OperativeControlsProps {
  myTeam: Team;
  currentTurn: Team;
  onEndTurn: () => void;
  disabled: boolean;
}

export function OperativeControls({ myTeam, currentTurn, onEndTurn, disabled }: OperativeControlsProps) {
  const isMyTurn = myTeam === currentTurn && !disabled;

  return (
    <div className="w-full max-w-md mx-auto flex justify-center">
      <Button
        onClick={onEndTurn}
        disabled={!isMyTurn}
        variant="outline"
        className="h-14 px-8 rounded-2xl border-2 border-accent/20 bg-accent/5 hover:bg-accent/10 text-accent font-black tracking-widest gap-3 transition-all hover:scale-105 active:scale-95"
      >
        <LogOut className="w-5 h-5" />
        CEASE OPERATION (END TURN)
      </Button>
    </div>
  );
}
