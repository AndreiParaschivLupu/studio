
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Radio, Bluetooth, Settings, Plus } from "lucide-react";
import { generateRoomId } from "@/lib/game-utils";

export default function Home() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  const handleCreateRoom = () => {
    const id = generateRoomId();
    router.push(`/room/${id}`);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.length >= 4) {
      router.push(`/room/${roomCode.toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[url('https://picsum.photos/seed/spy-network/1200/800')] bg-cover bg-fixed">
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm" />
      
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center gap-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <Shield className="w-12 h-12 text-secondary" />
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic">
            Agent <span className="text-secondary">Grid</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Secure digital interface for high-stakes intelligence operations. 
            Identify your assets before the opposition intercepts.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 w-full">
          <Card className="bg-card/50 backdrop-blur border-white/5 hover:border-primary/50 transition-colors rounded-3xl overflow-hidden group">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl font-bold flex items-center gap-3">
                <Plus className="w-6 h-6 text-primary" />
                Initiate Mission
              </CardTitle>
              <CardDescription>Establish a new encrypted communication channel.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleCreateRoom}
                className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-white rounded-2xl shadow-lg shadow-primary/20 group-hover:scale-[1.02] transition-transform"
              >
                CREATE PRIVATE ROOM
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-white/5 hover:border-secondary/50 transition-colors rounded-3xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl font-bold flex items-center gap-3">
                <Radio className="w-6 h-6 text-secondary" />
                Join Frequency
              </CardTitle>
              <CardDescription>Enter the secure code to join an active operation.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoinRoom} className="space-y-4">
                <Input 
                  placeholder="EX: AGENT1"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  className="h-14 text-center text-2xl font-black tracking-widest bg-muted/50 border-white/5 rounded-2xl"
                />
                <Button 
                  type="submit"
                  disabled={roomCode.length < 4}
                  className="w-full h-14 text-lg font-bold bg-secondary hover:bg-secondary/90 text-background rounded-2xl"
                >
                  INTERCEPT SIGNAL
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 opacity-60">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors">
            <Bluetooth className="w-4 h-4" />
            <span className="text-sm font-bold uppercase tracking-widest">Offline Mode</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors">
            <Users className="w-4 h-4" />
            <span className="text-sm font-bold uppercase tracking-widest">Recruit Friends</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors">
            <Settings className="w-4 h-4" />
            <span className="text-sm font-bold uppercase tracking-widest">Custom Deck</span>
          </button>
        </div>
      </div>
    </div>
  );
}
