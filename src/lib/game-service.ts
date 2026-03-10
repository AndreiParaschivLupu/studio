
import { GameState, Team, Player, Clue } from "./game-types";
import { generateBoard, getAssignedRole } from "./game-utils";

/**
 * Local state mock for the game service.
 * Manages state in-memory for the current tab.
 */

export const createInitialState = (roomId: string): GameState => {
  // Determine which team starts with more clues (9 vs 8)
  const startingTeam: Team = roomId.length % 2 === 0 ? 'red' : 'blue';
  const cards = generateBoard(startingTeam);
  const redScore = cards.filter(c => c.type === 'red').length;
  const blueScore = cards.filter(c => c.type === 'blue').length;

  // Mock a full room of 8 players for role assignment logic to work
  const players: Player[] = Array.from({ length: 8 }, (_, i) => ({
    ...getPlayerProfile(roomId, i),
    id: i.toString()
  }));

  return {
    roomId,
    cards,
    turn: startingTeam, // Team X (more clues) starts
    phase: 'clue',
    clue: null,
    redScore,
    blueScore,
    winner: null,
    status: 'playing',
    votes: {},
    players
  };
};

export const getPlayerProfile = (roomId: string, playerIndex: number): Player => {
  const assigned = getAssignedRole(roomId, playerIndex);
  return {
    id: playerIndex.toString(),
    team: assigned.team,
    role: assigned.role
  };
};

export function processClueSubmission(state: GameState, clue: Clue): GameState {
  return {
    ...state,
    clue,
    phase: 'guess',
    votes: {}
  };
}

export function processEndTurn(state: GameState): GameState {
  // Sequence: X -> Y -> X. Simply alternate turn on manual end.
  return {
    ...state,
    turn: state.turn === 'red' ? 'blue' : 'red',
    phase: 'clue',
    clue: null,
    votes: {}
  };
}

export function processVote(state: GameState, cardId: number, playerId: string): GameState {
  if (state.winner) return state;

  const player = state.players.find(p => p.id === playerId);
  if (!player || player.team !== state.turn || player.role !== 'operative') return state;

  const currentVotes = state.votes[cardId] || [];
  const isAdding = !currentVotes.includes(playerId);
  
  const updatedVotes = { ...state.votes };
  
  // Clear other votes for this player (one vote at a time)
  Object.keys(updatedVotes).forEach(cid => {
    const numericCid = Number(cid);
    updatedVotes[numericCid] = (updatedVotes[numericCid] || []).filter(id => id !== playerId);
  });

  if (isAdding) {
    updatedVotes[cardId] = [...(updatedVotes[cardId] || []), playerId];
  }

  // Consensus Logic: 
  // We need agreement from ALL active operatives on the current team.
  // In this local prototype, we'll assume consensus is reached if the current player votes,
  // OR if we want to simulate multiple players, we check against the total operatives assigned to that team.
  const teamOperatives = state.players.filter(p => p.team === state.turn && p.role === 'operative');
  const requiredVotes = teamOperatives.length;
  const actualVotes = updatedVotes[cardId].length;

  if (actualVotes >= requiredVotes) {
    const card = state.cards.find(c => c.id === cardId)!;
    const newCards = state.cards.map(c => 
      c.id === cardId ? { ...c, revealed: true } : c
    );

    let nextTurn = state.turn;
    let nextPhase = state.phase;
    let redScore = state.redScore;
    let blueScore = state.blueScore;
    let winner = state.winner;

    if (card.type === 'red') {
      redScore--;
      if (state.turn === 'blue') {
        nextTurn = 'red';
        nextPhase = 'clue';
      }
    } else if (card.type === 'blue') {
      blueScore--;
      if (state.turn === 'red') {
        nextTurn = 'blue';
        nextPhase = 'clue';
      }
    } else if (card.type === 'neutral') {
      nextTurn = state.turn === 'red' ? 'blue' : 'red';
      nextPhase = 'clue';
    } else if (card.type === 'assassin') {
      winner = state.turn === 'red' ? 'blue' : 'red';
    }

    if (redScore === 0) winner = 'red';
    if (blueScore === 0) winner = 'blue';

    return {
      ...state,
      cards: newCards,
      redScore,
      blueScore,
      turn: nextTurn,
      phase: nextPhase,
      winner,
      clue: nextPhase === 'clue' ? null : state.clue,
      votes: {} // Reset votes after a reveal
    };
  }

  return { ...state, votes: updatedVotes };
}
