import { Player, Match, Tournament } from '@/types/tournament';

/**
 * Calculate the next power of 2 greater than or equal to n
 */
function nextPowerOf2(n: number): number {
  return Math.pow(2, Math.ceil(Math.log2(n)));
}

/**
 * Calculate number of rounds needed
 */
function calculateRounds(bracketSize: number): number {
  return Math.log2(bracketSize);
}

/**
 * Distribute byes according to badminton rules:
 * - Byes are distributed evenly throughout the bracket
 * - Seeded players get byes first
 * - Byes spread across top and bottom halves
 * - Higher seeds get more favorable positions
 */
function distributePlayers(players: Player[], bracketSize: number): (Player | null)[] {
  const positions: (Player | null)[] = new Array(bracketSize).fill(null);
  const numByes = bracketSize - players.length;
  
  // Separate seeded and unseeded players
  const seededPlayers = players.filter(p => p.seed).sort((a, b) => (a.seed || 0) - (b.seed || 0));
  const unseededPlayers = players.filter(p => !p.seed);
  
  if (seededPlayers.length === 0) {
    // No seeding - distribute players evenly with byes spread throughout
    const byePositions = getEvenByeDistribution(bracketSize, numByes);
    let playerIndex = 0;
    
    for (let i = 0; i < bracketSize; i++) {
      if (!byePositions.includes(i)) {
        positions[i] = players[playerIndex++];
      }
    }
    return positions;
  }
  
  // Place seeded players in standard seeding positions
  const seedPositions = getSeedPositions(bracketSize, seededPlayers.length);
  seededPlayers.forEach((player, index) => {
    if (seedPositions[index] !== undefined) {
      positions[seedPositions[index]] = player;
    }
  });
  
  // Get bye positions that distribute evenly
  const byePositions = getEvenByeDistribution(bracketSize, numByes);
  
  // Remove positions already taken by seeded players from bye positions
  const availableByePositions = byePositions.filter(pos => positions[pos] === null);
  const actualByePositions = availableByePositions.slice(0, numByes);
  
  // Fill remaining positions with unseeded players
  let unseededIndex = 0;
  for (let i = 0; i < positions.length && unseededIndex < unseededPlayers.length; i++) {
    if (positions[i] === null && !actualByePositions.includes(i)) {
      positions[i] = unseededPlayers[unseededIndex++];
    }
  }
  
  return positions;
}

/**
 * Get bye positions that distribute evenly across the bracket
 * Byes are placed to spread evenly throughout the entire bracket
 */
function getEvenByeDistribution(bracketSize: number, numByes: number): number[] {
  if (numByes === 0) return [];
  
  const byePositions: number[] = [];
  
  // Calculate spacing between byes to distribute them evenly
  const step = bracketSize / numByes;
  
  // Place byes at even intervals, prioritizing odd positions (player2 slots)
  for (let i = 0; i < numByes; i++) {
    let position = Math.floor(i * step);
    // Make it odd to place in player2 slot
    if (position % 2 === 0) position += 1;
    // Ensure we don't exceed bracket size
    if (position >= bracketSize) position = bracketSize - 1 - (i * 2) % bracketSize;
    byePositions.push(position);
  }
  
  return Array.from(new Set(byePositions)).sort((a, b) => a - b);
}

/**
 * Get standard seeding positions for a bracket
 * Seeds 1-2 go to opposite ends, 3-4 in quarters, etc.
 */
function getSeedPositions(bracketSize: number, numSeeds: number): number[] {
  const positions: number[] = [];
  const rounds = Math.log2(bracketSize);
  
  // Standard seeding algorithm
  let currentSeeds = [0];
  
  for (let round = 0; round < rounds; round++) {
    const newSeeds: number[] = [];
    const step = bracketSize / Math.pow(2, round + 1);
    
    currentSeeds.forEach(seed => {
      newSeeds.push(seed);
      newSeeds.push(bracketSize - 1 - seed);
    });
    
    currentSeeds = newSeeds;
  }
  
  // Return only the positions we need for the number of seeds
  return currentSeeds.slice(0, numSeeds);
}

/**
 * Create matches for all rounds
 */
function createMatches(positions: (Player | null)[], totalRounds: number): Match[] {
  const matches: Match[] = [];
  let matchId = 0;
  
  // First round matches
  for (let i = 0; i < positions.length; i += 2) {
    matches.push({
      id: `match-${matchId++}`,
      round: 1,
      matchNumber: matches.filter(m => m.round === 1).length + 1,
      player1: positions[i],
      player2: positions[i + 1],
      winner: null,
    });
  }
  
  // Create subsequent round matches (empty initially)
  for (let round = 2; round <= totalRounds; round++) {
    const matchesInRound = Math.pow(2, totalRounds - round);
    for (let i = 0; i < matchesInRound; i++) {
      matches.push({
        id: `match-${matchId++}`,
        round,
        matchNumber: i + 1,
        player1: null,
        player2: null,
        winner: null,
      });
    }
  }
  
  // Auto-advance matches with byes (commented out to not declare winners on import)
  // autoAdvanceByes(matches);
  
  return matches;
}

/**
 * Automatically advance players who have byes (opponent is null)
 */
function autoAdvanceByes(matches: Match[]): void {
  const firstRoundMatches = matches.filter(m => m.round === 1);
  
  firstRoundMatches.forEach((match, index) => {
    if (match.player1 && !match.player2) {
      match.winner = match.player1;
      advanceWinner(matches, match);
    } else if (match.player2 && !match.player1) {
      match.winner = match.player2;
      advanceWinner(matches, match);
    }
  });
}

/**
 * Advance winner to next round
 */
export function advanceWinner(matches: Match[], match: Match): void {
  if (!match.winner) return;
  
  const nextRound = match.round + 1;
  const nextMatchNumber = Math.ceil(match.matchNumber / 2);
  const nextMatch = matches.find(m => m.round === nextRound && m.matchNumber === nextMatchNumber);
  
  if (nextMatch) {
    // Determine if winner goes to player1 or player2 slot
    if (match.matchNumber % 2 === 1) {
      nextMatch.player1 = match.winner;
    } else {
      nextMatch.player2 = match.winner;
    }
    
    // Auto-advance if opponent is still null after this update
    if (nextMatch.player1 && !nextMatch.player2) {
      nextMatch.winner = nextMatch.player1;
      advanceWinner(matches, nextMatch);
    } else if (nextMatch.player2 && !nextMatch.player1) {
      nextMatch.winner = nextMatch.player2;
      advanceWinner(matches, nextMatch);
    }
  }
}

/**
 * Generate a complete tournament draw
 */
export function generateDraw(
  tournamentName: string,
  players: Player[]
): Tournament {
  if (players.length < 2) {
    throw new Error('At least 2 players are required for a tournament');
  }
  
  const bracketSize = nextPowerOf2(players.length);
  const totalRounds = calculateRounds(bracketSize);
  const positions = distributePlayers(players, bracketSize);
  const matches = createMatches(positions, totalRounds);
  
  return {
    id: `tournament-${Date.now()}`,
    name: tournamentName,
    players,
    matches,
    totalRounds,
    bracketSize,
  };
}

/**
 * Update match with winner and score
 */
export function updateMatchResult(
  tournament: Tournament,
  matchId: string,
  winner: Player,
  score?: {
    player1Games: number;
    player2Games: number;
    games: { player1Score: number; player2Score: number }[];
  }
): Tournament {
  const matches = [...tournament.matches];
  const matchIndex = matches.findIndex(m => m.id === matchId);
  
  if (matchIndex === -1) return tournament;
  
  const match = { ...matches[matchIndex] };
  match.winner = winner;
  match.score = score;
  matches[matchIndex] = match;
  
  // Advance winner to next round
  advanceWinner(matches, match);
  
  return {
    ...tournament,
    matches,
  };
}
