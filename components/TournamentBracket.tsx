'use client';

import { useState } from 'react';
import { Tournament, Match, Player } from '@/types/tournament';
import MatchCard from './MatchCard';

interface TournamentBracketProps {
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
}

export default function TournamentBracket({ tournament, setTournament }: TournamentBracketProps) {
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const getRoundName = (round: number): string => {
    const matchesInRound = Math.pow(2, tournament.totalRounds - round);
    if (round === tournament.totalRounds) return 'Final';
    if (round === tournament.totalRounds - 1) return 'Semi-Finals';
    if (round === tournament.totalRounds - 2) return 'Quarter-Finals';
    return `Round ${round}`;
  };

  const getMatchesByRound = (round: number): Match[] => {
    return tournament.matches.filter(m => m.round === round);
  };

  const exportBracket = () => {
    const data = JSON.stringify(tournament, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tournament.name.replace(/\s+/g, '_')}_draw.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printBracket = () => {
    window.print();
  };

  return (
    <div id="tournament-bracket" className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
              {tournament.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {tournament.players.length} players • {tournament.totalRounds} rounds
            </p>
          </div>
          <div className="flex gap-2 no-print">
            <button
              onClick={printBracket}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              🖨️ Print
            </button>
            <button
              onClick={exportBracket}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              💾 Export
            </button>
          </div>
        </div>
      </div>

      {/* Tournament Bracket */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-8 min-w-max">
          {Array.from({ length: tournament.totalRounds }, (_, i) => i + 1).map((round) => {
            const matches = getMatchesByRound(round);
            return (
              <div key={round} className="flex flex-col" style={{ minWidth: '280px' }}>
                {/* Round Header */}
                <div className="mb-4 text-center">
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                    {getRoundName(round)}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {matches.length} {matches.length === 1 ? 'match' : 'matches'}
                  </p>
                </div>

                {/* Matches */}
                <div className="flex flex-col gap-4 flex-1 justify-around">
                  {matches.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      tournament={tournament}
                      setTournament={setTournament}
                      onSelectMatch={setSelectedMatch}
                      isSelected={selectedMatch?.id === match.id}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Champion Display */}
      {tournament.matches[tournament.matches.length - 1]?.winner && (
        <div className="mt-8 p-6 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-lg text-center">
          <div className="text-4xl mb-2">🏆</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">Champion</h3>
          <p className="text-3xl font-bold text-gray-900">
            {tournament.matches[tournament.matches.length - 1]?.winner?.name}
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Legend:</h4>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Winner</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
            <span>TBD / Bye</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded">
              SEED
            </span>
            <span>Seeded Player</span>
          </div>
        </div>
      </div>
    </div>
  );
}
