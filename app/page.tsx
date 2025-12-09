'use client';

import { useState } from 'react';
import TournamentSetup from '@/components/TournamentSetup';
import TournamentBracket from '@/components/TournamentBracket';
import { Tournament } from '@/types/tournament';

export default function Home() {
  const [tournament, setTournament] = useState<Tournament | null>(null);

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            🏸 Badminton Tournament Draw
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Create professional knockout draws following official badminton rules
          </p>
        </header>

        {!tournament ? (
          <TournamentSetup onCreateTournament={setTournament} />
        ) : (
          <div>
            <button
              onClick={() => setTournament(null)}
              className="mb-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition"
            >
              ← New Tournament
            </button>
            <TournamentBracket tournament={tournament} setTournament={setTournament} />
          </div>
        )}
      </div>
    </main>
  );
}
