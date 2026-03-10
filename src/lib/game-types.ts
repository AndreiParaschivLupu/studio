
export type Team = 'red' | 'blue';
export type Role = 'spymaster' | 'operative';
export type CardType = 'red' | 'blue' | 'neutral' | 'assassin';

export interface Card {
  id: number;
  word: string;
  type: CardType;
  revealed: boolean;
}

export interface Clue {
  word: string;
  count: number;
}

export interface Player {
  id: string; // Using playerIndex as ID for this prototype
  team: Team;
  role: Role;
}

export interface GameState {
  roomId: string;
  cards: Card[];
  turn: Team;
  phase: 'clue' | 'guess';
  clue: Clue | null;
  redScore: number;
  blueScore: number;
  winner: Team | null;
  status: 'lobby' | 'playing' | 'ended';
  votes: Record<number, string[]>; // cardId -> array of playerIds
  players: Player[];
}
