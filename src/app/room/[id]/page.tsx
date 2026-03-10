
"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { WordCard } from "@/components/game/WordCard";
import { GameStats } from "@/components/game/GameStats";
import { SpymasterControls } from "@/components/game/SpymasterControls";
import { OperativeControls } from "@/components/game/OperativeControls";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Team, Role, GameState, Clue, Player } from "@/lib/game-types";
import { ChevronLeft, Info, RefreshCw, Share2, User, ShieldCheck, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { joinRoom, submitClue as submitClueToDb, castVote, endTurn as endTurnInDb } from "@/lib/game-service";

function RoomContent() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const playerIndex = parseInt(searchParams.get("p") || "0");
  const [player, setPlayer] = useState<Player | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    joinRoom(id as string, playerIndex)
      .then((assignedPlayer) => {
        if (isMounted) setPlayer(assignedPlayer);
      })
      .catch((err) => {
        if (isMounted) setError("Failed to initialize mission profile.");
        console.error(err);
      });

    const unsubscribe = onSnapshot(
      doc(db, "rooms", id as string),
      (snap) => {
        if (snap.exists() && isMounted) {
          setGameState(snap.data() as GameState);
        }
      },
      (err) => {
        if (isMounted) setError("Signal lost. Check your connection.");
        console.error(err);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [id, playerIndex]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <p className="text-xl font-bold uppercase tracking-tighter">{error}</p>
        <Button onClick={() => window.location.reload()} variant="outline">Retry Sync</Button>
      </div>
    );
  }

  if (!gameState || !player) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs font-black uppercase tracking-widest opacity-40">Decrypting Channel...</p>
      </div>
    );
  }

  const handleReveal = (cardId: number) => {
    if (gameState.winner) return;
    castVote(id as string, cardId, player.id);
  };

  const handleSubmitClue = (clue: Clue) => {
    submitClueToDb(id as string, clue);
    toast({
      title: "Transmission Received",
      description: `Clue: ${clue.word.toUpperCase()} for ${clue.count}`,
    });
  };

  const handleEndTurn = () => {
    endTurnInDb(id as string);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Signal Relayed",
      description: "Room URL copied to clipboard.",
    });
  };

  const teamOperatives = gameState.players.filter(p => p.team === gameState.turn && p.role === 'operative');

  return (
    <div className="min-h-screen bg-background pb-20">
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

          <div className="flex items-center gap-4">
            <div className={cn(
              "flex items-center gap-3 px-4 py-2 rounded-2xl border-2 transition-all shadow-sm",
              player.team === 'red' ? "bg-red-600/10 border-red-600/30 text-red-500" : "bg-primary/10 border-primary/30 text-primary"
            )}>
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Assigned Profile</span>
                <span className="text-sm font-bold tracking-tighter uppercase italic">
                  {player.team} {player.role}
                </span>
              </div>
              <div className={cn(
                "p-2 rounded-xl",
                player.team === 'red' ? "bg-red-600 text-white" : "bg-primary text-white"
              )}>
                {player.role === 'spymaster' ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
            </div>

            <Button variant="outline" size="icon" onClick={handleShare} className="rounded-xl">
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

        <div className="grid grid-cols-5 gap-2 md:gap-4 mb-12">
          {gameState.cards.map((card) => (
            <WordCard 
              key={card.id}
              card={card}
              role={player.role}
              myTeam={player.team}
              myId={player.id}
              currentTurn={gameState.turn}
              votes={gameState.votes[card.id] || []}
              teamOperatives={teamOperatives}
              onReveal={handleReveal}
              disabled={!!gameState.winner || (player.role === 'operative' && (gameState.phase !== 'guess' || player.team !== gameState.turn))}
            />
          ))}
        </div>

        <div className="fixed bottom-6 left-0 right-0 z-50 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            {player.role === 'spymaster' ? (
              <SpymasterControls 
                myTeam={player.team}
                currentTurn={gameState.turn}
                onSubmitClue={handleSubmitClue}
                disabled={!!gameState.winner || gameState.phase !== 'clue'}
              />
            ) : (
              <OperativeControls 
                myTeam={player.team}
                currentTurn={gameState.turn}
                onEndTurn={handleEndTurn}
                disabled={!!gameState.winner || gameState.phase !== 'guess'}
              />
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-4 text-center opacity-40">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4" />
            <p className="text-sm font-medium">
              {player.role === 'spymaster' 
                ? (gameState.phase === 'clue' && gameState.turn === player.team ? "Submit your clue to begin the field operation." : "Awaiting operative field analysis.") 
                : (gameState.phase === 'guess' && gameState.turn === player.team ? "Tap a card to signal your choice. Consensus required if other operatives are active." : "Waiting for intelligence update.")}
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
