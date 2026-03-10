
import { Card, CardType, Team, Role } from './game-types';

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

/**
 * Assigns a role based on player index and room ID.
 * First 4 players (0-3) get mandatory roles in random order.
 * Next 4 players (4-7) fill operative slots.
 */
export function getAssignedRole(roomId: string, playerIndex: number): { team: Team; role: Role } {
  // Simple seeded random to keep assignments stable for a specific room ID
  let seed = 0;
  for (let i = 0; i < roomId.length; i++) {
    seed += roomId.charCodeAt(i);
  }

  const seededRandom = (s: number) => {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };

  const mandatoryPool = [
    { team: 'blue', role: 'spymaster' },
    { team: 'red', role: 'spymaster' },
    { team: 'blue', role: 'operative' },
    { team: 'red', role: 'operative' },
  ] as const;

  const optionalPool = [
    { team: 'blue', role: 'operative' },
    { team: 'red', role: 'operative' },
    { team: 'blue', role: 'operative' },
    { team: 'red', role: 'operative' },
  ] as const;

  // Create a shuffled version of the mandatory pool
  const shuffledMandatory = [...mandatoryPool].sort((a, b) => {
    // We use the room seed to ensure the "randomness" is consistent for everyone in the same room
    const valA = seededRandom(seed + mandatoryPool.indexOf(a));
    const valB = seededRandom(seed + mandatoryPool.indexOf(b));
    return valA - valB;
  });

  // Create a shuffled version of the optional pool
  const shuffledOptional = [...optionalPool].sort((a, b) => {
    const valA = seededRandom(seed + optionalPool.indexOf(a) + 100);
    const valB = seededRandom(seed + optionalPool.indexOf(b) + 100);
    return valA - valB;
  });

  const fullSequence = [...shuffledMandatory, ...shuffledOptional];
  
  // Wrap around if more than 8 players (though rule says max 8)
  return fullSequence[playerIndex % 8] || fullSequence[0];
}
