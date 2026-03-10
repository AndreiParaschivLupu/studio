
"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { WordCard } from "@/components/game/WordCard";
import { GameStats } from "@/components/game/GameStats";
import { SpymasterControls } from "@/components/game/SpymasterControls";
import { OperativeControls } from "@/components/game/OperativeControls";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, Team, Role, GameState, Clue } from "@/lib/game-types";
import { generateBoard } from "@/lib/game-utils";
import { ChevronLeft, Info, RefreshCw, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function RoomPage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  // Local game state (mocking real-time sync for this prototype)
  const [gameState, setGameState] = useState<GameState>({
    roomId: id as string,
    cards: [],
    turn: 'red',
    clue: null,
    redScore: 0,
    blueScore: 0,
    winner: null,
    status: 'playing',
    history: []
  });

  // Player state
  const [role, setRole] = useState<Role>('operative');
  const [team, setTeam] = useState<Team>('red');

  useEffect(() => {
    // Initial board setup
    const startingTeam = Math.random() > 0.5 ? 'red' : 'blue';
    const cards = generateBoard(startingTeam);
    const redScore = cards.filter(c => c.type === 'red').length;
    const blueScore = cards.filter(c => c.type === 'blue').length;
    
    setGameState(prev => ({
      ...prev,
      cards,
      turn: startingTeam,
      redScore,
      blueScore
    }));
  }, [id]);

  const handleReveal = (cardId: number) => {
    if (gameState.winner) return;

    setGameState(prev => {
      const card = prev.cards.find(c => c.id === cardId);
      if (!card || card.revealed) return prev;

      const newCards = prev.cards.map(c => 
        c.id === cardId ? { ...c, revealed: true } : c
      );

      let nextTurn = prev.turn;
      let redScore = prev.redScore;
      let blueScore = prev.blueScore;
      let winner = prev.winner;

      if (card.type === 'red') {
        redScore--;
        if (prev.turn === 'blue') nextTurn = 'red';
      } else if (card.type === 'blue') {
        blueScore--;
        if (prev.turn === 'red') nextTurn = 'blue';
      } else if (card.type === 'neutral') {
        nextTurn = prev.turn === 'red' ? 'blue' : 'red';
      } else if (card.type === 'assassin') {
        winner = prev.turn === 'red' ? 'blue' : 'red';
      }

      if (redScore === 0) winner = 'red';
      if (blueScore === 0) winner = 'blue';

      return {
        ...prev,
        cards: newCards,
        redScore,
        blueScore,
        turn: nextTurn,
        winner,
        clue: nextTurn !== prev.turn ? null : prev.clue
      };
    });
  };

  const handleSubmitClue = (clue: Clue) => {
    setGameState(prev => ({ ...prev, clue }));
    toast({
      title: "Transmission Received",
      description: `Clue: ${clue.word.toUpperCase()} for ${clue.count}`,
    });
  };

  const handleEndTurn = () => {
    setGameState(prev => ({
      ...prev,
      turn: prev.turn === 'red' ? 'blue' : 'red',
      clue: null
    }));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Signal Relayed",
      description: "Room URL copied to clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header Bar */}
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur border-b border-white/5 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-xl font-black italic tracking-tighter uppercase">
                Room <span className="text-secondary">{id}</span>
              </h2>
              <Badge variant="outline" className="text-[10px] opacity-60">ENCRYPTED CHANNEL</Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Tabs value={team} onValueChange={(v) => setTeam(v as Team)} className="hidden sm:block">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="red" className="data-[state=active]:bg-red-600 data-[state=active]:text-white">RED</TabsTrigger>
                <TabsTrigger value="blue" className="data-[state=active]:bg-primary data-[state=active]:text-white">BLUE</TabsTrigger>
              </TabsList>
            </Tabs>
            <Tabs value={role} onValueChange={(v) => setRole(v as Role)}>
              <TabsList className="bg-muted/50">
                <TabsTrigger value="operative">OPERATIVE</TabsTrigger>
                <TabsTrigger value="spymaster">SPYMASTER</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="outline" size="icon" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <GameStats 
          redScore={gameState.redScore}
          blueScore={gameState.blueScore}
          currentTurn={gameState.turn}
          clue={gameState.clue}
          winner={gameState.winner}
        />

        {/* 5x5 Grid */}
        <div className="grid grid-cols-5 gap-2 md:gap-4 mb-12">
          {gameState.cards.map((card) => (
            <WordCard 
              key={card.id}
              card={card}
              role={role}
              myTeam={team}
              currentTurn={gameState.turn}
              onReveal={handleReveal}
              disabled={!!gameState.winner || (role === 'operative' && !gameState.clue)}
            />
          ))}
        </div>

        {/* Controls Overlay */}
        <div className="fixed bottom-6 left-0 right-0 z-50 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            {role === 'spymaster' ? (
              <SpymasterControls 
                myTeam={team}
                currentTurn={gameState.turn}
                onSubmitClue={handleSubmitClue}
                disabled={!!gameState.winner || !!gameState.clue}
              />
            ) : (
              <OperativeControls 
                myTeam={team}
                currentTurn={gameState.turn}
                onEndTurn={handleEndTurn}
                disabled={!!gameState.winner || !gameState.clue}
              />
            )}
          </div>
        </div>
        
        {/* Footer Info */}
        <div className="flex flex-col items-center gap-4 text-center opacity-40">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4" />
            <p className="text-sm font-medium">
              {role === 'spymaster' 
                ? "You see all card types. Give a clue and a number to help your team find their words." 
                : "Awaiting instructions from your Spymaster. Tap a card to confirm your guess."}
            </p>
          </div>
          <Button variant="link" className="text-muted-foreground" onClick={() => window.location.reload()}>
            <RefreshCw className="w-3 h-3 mr-2" />
            REBOOT SESSION
          </Button>
        </div>
      </main>
    </div>
  );
}
