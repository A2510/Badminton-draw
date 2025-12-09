'use client';

import { useState } from 'react';
import { Match, Tournament, Player } from '@/types/tournament';
import { updateMatchResult } from '@/lib/drawGenerator';
import ScoreModal from './ScoreModal';

interface MatchCardProps {
  match: Match;
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
  onSelectMatch: (match: Match | null) => void;
  isSelected: boolean;
}

export default function MatchCard({
  match,
  tournament,
  setTournament,
  onSelectMatch,
  isSelected,
}: MatchCardProps) {
  const [showScoreModal, setShowScoreModal] = useState(false);

  const canEnterScore = match.player1 && match.player2 && !match.winner;

  const handleSetWinner = (winner: Player) => {
    setShowScoreModal(true);
  };

  const handleScoreSubmit = (
    winner: Player,
    score: {
      player1Games: number;
      player2Games: number;
      games: { player1Score: number; player2Score: number }[];
    }
  ) => {
    const updatedTournament = updateMatchResult(tournament, match.id, winner, score);
    setTournament(updatedTournament);
    setShowScoreModal(false);
    onSelectMatch(null);
  };

  const getPlayerDisplay = (player: Player | null, isWinner: boolean) => {
    if (!player) {
      return (
        <div className="text-gray-400 dark:text-gray-500 italic text-sm">
          TBD
        </div>
      );
    }

    return (
      <div
        className={`flex items-center justify-between p-2 rounded transition ${
          isWinner
            ? 'bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500'
            : 'bg-gray-50 dark:bg-gray-700'
        }`}
      >
        <div className="flex items-center gap-2">
          {player.seed && (
            <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-1.5 py-0.5 rounded">
              {player.seed}
            </span>
          )}
          <span className={`${isWinner ? 'font-bold' : ''} text-gray-800 dark:text-white`}>
            {player.name}
          </span>
        </div>
        {match.score && (
          <span className="text-sm font-mono text-gray-600 dark:text-gray-400">
            {match.winner?.id === player.id ? match.score.player1Games : match.score.player2Games}
          </span>
        )}
      </div>
    );
  };

  const isBye = (match.player1 && !match.player2) || (match.player2 && !match.player1);

  return (
    <>
      <div
        className={`border-2 rounded-lg p-3 transition cursor-pointer ${
          isSelected
            ? 'border-blue-500 shadow-lg'
            : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700'
        } bg-white dark:bg-gray-800`}
        onClick={() => onSelectMatch(isSelected ? null : match)}
      >
        {/* Match Number */}
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-semibold">
          Match {match.matchNumber}
          {isBye && (
            <span className="ml-2 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded text-xs">
              BYE
            </span>
          )}
        </div>

        {/* Players */}
        <div className="space-y-2 mb-3">
          {getPlayerDisplay(match.player1, match.winner?.id === match.player1?.id)}
          <div className="text-center text-xs text-gray-400 dark:text-gray-500">vs</div>
          {getPlayerDisplay(match.player2, match.winner?.id === match.player2?.id)}
        </div>

        {/* Score Display */}
        {match.score && match.score.games.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Score:</div>
            <div className="flex gap-2 text-xs font-mono">
              {match.score.games.map((game, idx) => (
                <span
                  key={idx}
                  className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-800 dark:text-white"
                >
                  {game.player1Score}-{game.player2Score}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {canEnterScore && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowScoreModal(true);
            }}
            className="w-full mt-3 py-2 bg-blue-600 text-white text-sm font-semibold rounded hover:bg-blue-700 transition"
          >
            Enter Result
          </button>
        )}

        {match.winner && (
          <div className="mt-3 text-center">
            <span className="inline-block bg-green-600 text-white text-xs font-bold px-3 py-1 rounded">
              ✓ Winner: {match.winner.name}
            </span>
          </div>
        )}
      </div>

      {showScoreModal && match.player1 && match.player2 && (
        <ScoreModal
          match={match}
          player1={match.player1}
          player2={match.player2}
          onClose={() => setShowScoreModal(false)}
          onSubmit={handleScoreSubmit}
        />
      )}
    </>
  );
}
