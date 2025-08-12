export interface Player {
  id: number;
  name: string;
  stack: number;
  cards: string[];
}

export interface Action {
  playerId: number;
  type: 'fold' | 'check' | 'call' | 'bet' | 'raise' | 'allin';
  amount?: number;
}

export interface GameState {
  players: Player[];
  dealer: number;
  smallBlind: number;
  bigBlind: number;
  pot: number;
  communityCards: string[];
  logs: string[];
  currentPlayer: number;
  currentBet: number;
}

export interface PokerHand {
  uuid: string; dealer: number; stacks: number;
  hands: string[]; actions: string; board: string[]; winnings: number[];
}
