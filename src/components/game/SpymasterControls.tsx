
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Send, UserCog } from "lucide-react";
import { Clue, Team } from "@/lib/game-types";

interface SpymasterControlsProps {
  myTeam: Team;
  currentTurn: Team;
  onSubmitClue: (clue: Clue) => void;
  disabled: boolean;
}

export function SpymasterControls({ myTeam, currentTurn, onSubmitClue, disabled }: SpymasterControlsProps) {
  const [clueWord, setClueWord] = useState("");
  const [clueCount, setClueCount] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clueWord || clueCount < 1) return;
    onSubmitClue({ word: clueWord, count: clueCount });
    setClueWord("");
    setClueCount(1);
  };

  const isActive = myTeam === currentTurn && !disabled;

  return (
    <div className="w-full max-w-md mx-auto bg-card border border-border p-6 rounded-3xl shadow-xl">
      <div className="flex items-center gap-2 mb-4">
        <UserCog className="w-5 h-5 text-secondary" />
        <h3 className="font-bold text-lg">Intel Submission</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="clue-word" className="text-xs font-bold uppercase text-muted-foreground">Strategic Keyword</Label>
          <Input
            id="clue-word"
            placeholder="Single word..."
            value={clueWord}
            onChange={(e) => setClueWord(e.target.value.trim().split(" ")[0])}
            disabled={!isActive}
            className="bg-muted/50 border-white/5 h-12 text-lg font-bold"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="clue-count" className="text-xs font-bold uppercase text-muted-foreground">Agent Count</Label>
            <Input
              id="clue-count"
              type="number"
              min={1}
              max={9}
              value={clueCount}
              onChange={(e) => setClueCount(parseInt(e.target.value))}
              disabled={!isActive}
              className="bg-muted/50 border-white/5 h-12 font-bold"
            />
          </div>
          <div className="flex items-end">
            <Button
              type="submit"
              disabled={!isActive || !clueWord}
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold gap-2"
            >
              <Send className="w-4 h-4" />
              SEND INTEL
            </Button>
          </div>
        </div>
      </form>
      
      {!isActive && (
        <p className="mt-4 text-center text-xs text-muted-foreground animate-pulse">
          Awaiting field reports or opposing transmission...
        </p>
      )}
    </div>
  );
}
