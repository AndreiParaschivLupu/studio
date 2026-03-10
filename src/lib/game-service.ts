
import { GameState, Team, Player, Clue } from "./game-types";
import { generateBoard, getAssignedRole } from "./game-utils";

/**
 * Local state mock for the game service.
 * Since Firestore is being rolled back, this manages state in-memory for the current tab.
 */

export const createInitialState = (roomId: string): GameState => {
  const startingTeam = roomId.length % 2 === 0 ? 'red' : 'blue';
  const cards = generateBoard(startingTeam);
  const redScore = cards.filter(c => c.type === 'red').length;
  const blueScore = cards.filter(c => c.type === 'blue').length;

  return {
    roomId,
    cards,
    turn: startingTeam,
    phase: 'clue',
    clue: null,
    redScore,
    blueScore,
    winner: null,
    status: 'playing',
    votes: {},
    players: []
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

// These functions now operate on local state provided by the component
export function processClueSubmission(state: GameState, clue: Clue): GameState {
  return {
    ...state,
    clue,
    phase: 'guess',
    votes: {}
  };
}

export function processEndTurn(state: GameState): GameState {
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

  const currentVotes = state.votes[cardId] || [];
  const isAdding = !currentVotes.includes(playerId);
  
  const updatedVotes = { ...state.votes };
  // Clear other votes for this player
  Object.keys(updatedVotes).forEach(cid => {
    updatedVotes[Number(cid)] = (updatedVotes[Number(cid)] || []).filter(id => id !== playerId);
  });

  if (isAdding) {
    updatedVotes[cardId] = [...(updatedVotes[cardId] || []), playerId];
  }

  // Check consensus (For local rollback, we assume consensus is 1 vote if testing solo)
  // In a real multi-player scenario, this would be based on players list
  if (updatedVotes[cardId].length >= 1) {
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
      votes: {}
    };
  }

  return { ...state, votes: updatedVotes };
}
