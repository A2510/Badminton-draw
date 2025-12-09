export interface Player {
  id: string;
  name: string;
  seed?: number;
}

export interface Match {
  id: string;
  round: number;
  matchNumber: number;
  player1: Player | null;
  player2: Player | null;
  winner: Player | null;
  score?: {
    player1Games: number;
    player2Games: number;
    games: {
      player1Score: number;
      player2Score: number;
    }[];
  };
}

export interface Tournament {
  id: string;
  name: string;
  players: Player[];
  matches: Match[];
  totalRounds: number;
  bracketSize: number;
}
