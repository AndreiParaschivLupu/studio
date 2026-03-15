
"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { WordCard } from "@/components/game/WordCard";
import { GameStats } from "@/components/game/GameStats";
import { SpymasterControls } from "@/components/game/SpymasterControls";
import { OperativeControls } from "@/components/game/OperativeControls";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GameState, Clue, Player } from "@/lib/game-types";
import { ChevronLeft, Info, RefreshCw, Share2, User, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
  createInitialState, 
  processClueSubmission, 
  processEndTurn, 
  processVote 
} from "@/lib/game-service";

function RoomContent() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string>("0");

  useEffect(() => {
    if (!id) return;
    const initialState = createInitialState(id as string);
    setGameState(initialState);
  }, [id]);

  if (!gameState) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs font-black uppercase tracking-widest opacity-40">Loading Mission Data...</p>
      </div>
    );
  }

  const currentPlayer = gameState.players.find(p => p.id === currentPlayerId) || gameState.players[0];

  const handleReveal = (cardId: number) => {
    if (gameState.winner) return;
    setGameState(prev => prev ? processVote(prev, cardId, currentPlayerId) : null);
  };

  const handleSubmitClue = (clue: Clue) => {
    setGameState(prev => prev ? processClueSubmission(prev, clue) : null);
    toast({
      title: "Transmission Received",
      description: `Clue: ${clue.word.toUpperCase()} for ${clue.count}`,
    });
  };

  const handleEndTurn = () => {
    setGameState(prev => prev ? processEndTurn(prev) : null);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Signal Relayed",
      description: "Room URL copied to clipboard.",
    });
  };

  const currentTeamOperatives = gameState.players.filter(p => p.team === gameState.turn && p.role === 'operative');

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur border-b border-white/5 p-4">
        <div className="max-w-7xl mx-auto flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <div>
                <h2 className="text-xl font-black italic tracking-tighter uppercase">
                  Room <span className="text-secondary">{id}</span>
                </h2>
                <Badge variant="outline" className="text-[10px] opacity-60">LOCAL PROTOTYPE</Badge>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={handleShare} className="rounded-xl">
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Identity Override</p>
            <Tabs value={currentPlayerId} onValueChange={setCurrentPlayerId} className="w-full">
              <TabsList className="bg-muted/30 border border-white/5 p-1 h-auto flex flex-wrap justify-start overflow-x-auto">
                {gameState.players.map((p) => (
                  <TabsTrigger 
                    key={p.id} 
                    value={p.id}
                    className={cn(
                      "px-3 py-2 text-[10px] font-bold uppercase tracking-tighter rounded-lg transition-all",
                      "data-[state=active]:bg-background data-[state=active]:shadow-lg",
                      p.team === 'red' 
                        ? "text-red-500/60 data-[state=active]:text-red-500 data-[state=active]:ring-1 data-[state=active]:ring-red-500/30" 
                        : "text-primary/60 data-[state=active]:text-primary data-[state=active]:ring-1 data-[state=active]:ring-primary/30"
                    )}
                  >
                    <div className="flex flex-col items-center gap-0.5">
                      <span>{p.team}</span>
                      <span className="opacity-60">{p.role === 'spymaster' ? 'SPY' : 'OP'} {parseInt(p.id) > 3 ? `#${p.id}` : ''}</span>
                    </div>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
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

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 md:gap-4 mb-12">
          {gameState.cards.map((card) => (
            <WordCard 
              key={card.id}
              card={card}
              role={currentPlayer.role}
              myTeam={currentPlayer.team}
              myId={currentPlayer.id}
              currentTurn={gameState.turn}
              votes={gameState.votes[card.id] || []}
              teamOperatives={currentTeamOperatives}
              onReveal={handleReveal}
              disabled={!!gameState.winner || (currentPlayer.role === 'operative' && (gameState.phase !== 'guess' || currentPlayer.team !== gameState.turn))}
            />
          ))}
        </div>

        <div className="fixed bottom-6 left-0 right-0 z-50 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            {currentPlayer.role === 'spymaster' ? (
              <SpymasterControls 
                myTeam={currentPlayer.team}
                currentTurn={gameState.turn}
                onSubmitClue={handleSubmitClue}
                disabled={!!gameState.winner || gameState.phase !== 'clue'}
              />
            ) : (
              <OperativeControls 
                myTeam={currentPlayer.team}
                currentTurn={gameState.turn}
                onEndTurn={handleEndTurn}
                disabled={!!gameState.winner || gameState.phase !== 'guess'}
              />
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-4 text-center opacity-40 mb-20">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4" />
            <p className="text-sm font-medium">
              {currentPlayer.role === 'spymaster' 
                ? (gameState.phase === 'clue' && gameState.turn === currentPlayer.team ? "Submit intel to guide your operatives." : "Awaiting operative field report.") 
                : (gameState.phase === 'guess' && gameState.turn === currentPlayer.team ? "Select assets to reveal them (requires team consensus)." : "Waiting for intelligence update.")}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RoomPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><RefreshCw className="w-8 h-8 animate-spin text-primary" /></div>}>
      <RoomContent />
    </Suspense>
  );
}
