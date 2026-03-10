
import { Card, CardType, Team } from './game-types';

const WORDS = [
  "AGENT", "ALIBI", "AMBUSH", "BOMB", "CIPHER", "CODE", "CONTACT", "COVERT",
  "DECOY", "DISGUISE", "ESCAPE", "FALCON", "GADGET", "GHOST", "HAWK", "INFILTRATE",
  "INTEL", "JACKPOT", "KEY", "LASER", "MISSION", "NETWORK", "OPERATION", "PARACHUTE",
  "PASSWORD", "QUARTZ", "RADAR", "SATELLITE", "SHADOW", "SIGNAL", "SNIPER", "SPY",
  "STEALTH", "SURVEILLANCE", "TARGET", "THREAT", "TRACKER", "TRAITOR", "TUNNEL", "UNDERCOVER",
  "VALVE", "VAULT", "WHISPER", "X-RAY", "YARD", "ZERO", "ARMOR", "BAIT", "BREACH", "CHASE"
];

export function generateBoard(startingTeam: Team): Card[] {
  const shuffledWords = [...WORDS].sort(() => Math.random() - 0.5).slice(0, 25);
  const types: CardType[] = [
    'assassin',
    ...Array(7).fill('neutral' as CardType),
    ...Array(startingTeam === 'red' ? 9 : 8).fill('red' as CardType),
    ...Array(startingTeam === 'blue' ? 9 : 8).fill('blue' as CardType),
  ];
  
  const shuffledTypes = types.sort(() => Math.random() - 0.5);
  
  return shuffledWords.map((word, i) => ({
    id: i,
    word,
    type: shuffledTypes[i],
    revealed: false,
  }));
}

export function generateRoomId(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}
