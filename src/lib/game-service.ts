
import { db } from "./firebase";
import { 
  doc, 
  setDoc, 
  onSnapshot, 
  updateDoc, 
  getDoc 
} from "firebase/firestore";
import { GameState, Card, Team, Role, Player, Clue } from "./game-types";
import { generateBoard, getAssignedRole } from "./game-utils";

export const createRoom = async (roomId: string) => {
  const startingTeam = roomId.length % 2 === 0 ? 'red' : 'blue';
  const cards = generateBoard(startingTeam);
  const redScore = cards.filter(c => c.type === 'red').length;
  const blueScore = cards.filter(c => c.type === 'blue').length;

  const initialState: GameState = {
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

  await setDoc(doc(db, "rooms", roomId), initialState);
};

export const joinRoom = async (roomId: string, playerIndex: number) => {
  const roomRef = doc(db, "rooms", roomId);
  const snap = await getDoc(roomRef);
  
  if (!snap.exists()) {
    await createRoom(roomId);
  }

  const assigned = getAssignedRole(roomId, playerIndex);
  const player: Player = {
    id: playerIndex.toString(),
    team: assigned.team,
    role: assigned.role
  };

  const currentData = (await getDoc(roomRef)).data() as GameState;
  const players = currentData.players || [];
  
  if (!players.find(p => p.id === player.id)) {
    await updateDoc(roomRef, {
      players: [...players, player]
    });
  }

  return player;
};

export const submitClue = async (roomId: string, clue: Clue) => {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    clue,
    phase: 'guess',
    votes: {} // Clear votes for new round
  });
};

export const castVote = async (roomId: string, cardId: number, playerId: string) => {
  const roomRef = doc(db, "rooms", roomId);
  const snap = await getDoc(roomRef);
  const state = snap.data() as GameState;

  const currentVotes = state.votes[cardId] || [];
  const newVotes = currentVotes.includes(playerId) 
    ? currentVotes.filter(id => id !== playerId)
    : [...currentVotes, playerId];

  const updatedVotes = { ...state.votes, [cardId]: newVotes };
  
  // Check if consensus is reached
  const teamOperatives = state.players.filter(p => p.team === state.turn && p.role === 'operative');
  const operativeCount = teamOperatives.length;

  if (newVotes.length >= operativeCount && operativeCount > 0) {
    // Consensus reached, reveal card
    await revealCard(roomId, cardId, state);
  } else {
    await updateDoc(roomRef, { votes: updatedVotes });
  }
};

const revealCard = async (roomId: string, cardId: number, state: GameState) => {
  const roomRef = doc(db, "rooms", roomId);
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

  await updateDoc(roomRef, {
    cards: newCards,
    redScore,
    blueScore,
    turn: nextTurn,
    phase: nextPhase,
    winner,
    clue: nextPhase === 'clue' ? null : state.clue,
    votes: {} // Clear all votes after reveal
  });
};

export const endTurn = async (roomId: string) => {
  const roomRef = doc(db, "rooms", roomId);
  const snap = await getDoc(roomRef);
  const state = snap.data() as GameState;
  
  await updateDoc(roomRef, {
    turn: state.turn === 'red' ? 'blue' : 'red',
    phase: 'clue',
    clue: null,
    votes: {}
  });
};
