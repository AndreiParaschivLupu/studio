
import { db } from "./firebase";
import { 
  doc, 
  setDoc, 
  updateDoc, 
  getDoc,
  runTransaction
} from "firebase/firestore";
import { GameState, Team, Player, Clue } from "./game-types";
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
  return initialState;
};

export const joinRoom = async (roomId: string, playerIndex: number): Promise<Player> => {
  const roomRef = doc(db, "rooms", roomId);
  
  const assigned = getAssignedRole(roomId, playerIndex);
  const player: Player = {
    id: playerIndex.toString(),
    team: assigned.team,
    role: assigned.role
  };

  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(roomRef);
      
      if (!snap.exists()) {
        const initialState = await createRoom(roomId);
        transaction.update(roomRef, {
          players: [player]
        });
      } else {
        const currentData = snap.data() as GameState;
        const players = currentData.players || [];
        if (!players.find(p => p.id === player.id)) {
          transaction.update(roomRef, {
            players: [...players, player]
          });
        }
      }
    });
  } catch (error) {
    console.error("Error joining room:", error);
  }

  return player;
};

export const submitClue = async (roomId: string, clue: Clue) => {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    clue,
    phase: 'guess',
    votes: {}
  });
};

export const castVote = async (roomId: string, cardId: number, playerId: string) => {
  const roomRef = doc(db, "rooms", roomId);
  
  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(roomRef);
    if (!snap.exists()) return;
    
    const state = snap.data() as GameState;
    if (state.winner) return;

    const currentVotes = state.votes[cardId] || [];
    const isAdding = !currentVotes.includes(playerId);
    
    // Clear other votes for this player (one vote at a time)
    const updatedVotes = { ...state.votes };
    Object.keys(updatedVotes).forEach(cid => {
      updatedVotes[Number(cid)] = (updatedVotes[Number(cid)] || []).filter(id => id !== playerId);
    });

    if (isAdding) {
      updatedVotes[cardId] = [...(updatedVotes[cardId] || []), playerId];
    }

    // Check consensus
    const teamOperatives = state.players.filter(p => p.team === state.turn && p.role === 'operative');
    const operativeCount = teamOperatives.length;
    const currentCardVotes = updatedVotes[cardId] || [];

    if (currentCardVotes.length >= operativeCount && operativeCount > 0) {
      // Consensus reached, reveal card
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

      transaction.update(roomRef, {
        cards: newCards,
        redScore,
        blueScore,
        turn: nextTurn,
        phase: nextPhase,
        winner,
        clue: nextPhase === 'clue' ? null : state.clue,
        votes: {} // Clear all votes after reveal
      });
    } else {
      transaction.update(roomRef, { votes: updatedVotes });
    }
  });
};

export const endTurn = async (roomId: string) => {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    turn: (await getDoc(roomRef)).data()?.turn === 'red' ? 'blue' : 'red',
    phase: 'clue',
    clue: null,
    votes: {}
  });
};
