'use client';

import { useState } from 'react';
import { Match, Player } from '@/types/tournament';

interface ScoreModalProps {
  match: Match;
  player1: Player;
  player2: Player;
  onClose: () => void;
  onSubmit: (
    winner: Player,
    score: {
      player1Games: number;
      player2Games: number;
      games: { player1Score: number; player2Score: number }[];
    }
  ) => void;
}

export default function ScoreModal({
  match,
  player1,
  player2,
  onClose,
  onSubmit,
}: ScoreModalProps) {
  const [games, setGames] = useState<{ player1Score: number; player2Score: number }[]>([
    { player1Score: 0, player2Score: 0 },
  ]);
  const [selectedWinner, setSelectedWinner] = useState<Player | null>(null);

  const addGame = () => {
    if (games.length < 3) {
      setGames([...games, { player1Score: 0, player2Score: 0 }]);
    }
  };

  const removeGame = (index: number) => {
    if (games.length > 1) {
      setGames(games.filter((_, i) => i !== index));
    }
  };

  const updateScore = (gameIndex: number, player: 'player1' | 'player2', value: string) => {
    const newGames = [...games];
    const score = parseInt(value) || 0;
    newGames[gameIndex][player === 'player1' ? 'player1Score' : 'player2Score'] = score;
    setGames(newGames);
  };

  const calculateWinner = (): { winner: Player | null; player1Games: number; player2Games: number } => {
    let player1Games = 0;
    let player2Games = 0;

    games.forEach((game) => {
      if (game.player1Score > game.player2Score) player1Games++;
      else if (game.player2Score > game.player1Score) player2Games++;
    });

    if (player1Games > player2Games) return { winner: player1, player1Games, player2Games };
    if (player2Games > player1Games) return { winner: player2, player1Games, player2Games };
    return { winner: null, player1Games, player2Games };
  };

  const handleSubmit = () => {
    const result = calculateWinner();
    
    if (!result.winner && !selectedWinner) {
      alert('Please enter a valid score or select a winner');
      return;
    }

    // Validate scores
    for (let game of games) {
      if (game.player1Score === game.player2Score) {
        alert('Game scores cannot be tied. Badminton matches must have a winner.');
        return;
      }
      if (game.player1Score < 0 || game.player2Score < 0) {
        alert('Scores cannot be negative');
        return;
      }
    }

    const winner = selectedWinner || result.winner!;
    onSubmit(winner, {
      player1Games: result.player1Games,
      player2Games: result.player2Games,
      games,
    });
  };

  const autoWinner = calculateWinner().winner;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Enter Match Result</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          {/* Players */}
          <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex justify-between items-center text-sm font-semibold text-gray-700 dark:text-gray-300">
              <div className="flex items-center gap-2">
                {player1.seed && (
                  <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-1.5 py-0.5 rounded">
                    {player1.seed}
                  </span>
                )}
                <span>{player1.name}</span>
              </div>
              <span className="text-gray-400">vs</span>
              <div className="flex items-center gap-2">
                {player2.seed && (
                  <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-1.5 py-0.5 rounded">
                    {player2.seed}
                  </span>
                )}
                <span>{player2.name}</span>
              </div>
            </div>
          </div>

          {/* Games */}
          <div className="space-y-4 mb-6">
            {games.map((game, index) => (
              <div key={index} className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Game {index + 1}
                  </span>
                  {games.length > 1 && (
                    <button
                      onClick={() => removeGame(index)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    value={game.player1Score}
                    onChange={(e) => updateScore(index, 'player1', e.target.value)}
                    className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-center dark:bg-gray-700 dark:text-white"
                    placeholder="0"
                  />
                  <span className="text-gray-500">-</span>
                  <input
                    type="number"
                    min="0"
                    value={game.player2Score}
                    onChange={(e) => updateScore(index, 'player2', e.target.value)}
                    className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-center dark:bg-gray-700 dark:text-white"
                    placeholder="0"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Add Game Button */}
          {games.length < 3 && (
            <button
              onClick={addGame}
              className="w-full mb-6 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              + Add Game
            </button>
          )}

          {/* Winner Display */}
          {autoWinner && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-800 dark:text-green-300">
                Based on scores: <strong>{autoWinner.name}</strong> wins (
                {calculateWinner().player1Games}-{calculateWinner().player2Games})
              </p>
            </div>
          )}

          {/* Manual Winner Selection (if needed) */}
          {!autoWinner && (
            <div className="mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Or manually select winner:
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedWinner(player1)}
                  className={`flex-1 py-2 rounded transition ${
                    selectedWinner?.id === player1.id
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {player1.name}
                </button>
                <button
                  onClick={() => setSelectedWinner(player2)}
                  className={`flex-1 py-2 rounded transition ${
                    selectedWinner?.id === player2.id
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {player2.name}
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-400 dark:hover:bg-gray-500 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Submit Result
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
