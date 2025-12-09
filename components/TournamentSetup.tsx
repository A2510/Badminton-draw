'use client';

import { useState } from 'react';
import { Player, Tournament } from '@/types/tournament';
import { generateDraw } from '@/lib/drawGenerator';
import * as XLSX from 'xlsx';

interface TournamentSetupProps {
  onCreateTournament: (tournament: Tournament) => void;
}

export default function TournamentSetup({ onCreateTournament }: TournamentSetupProps) {
  const [tournamentName, setTournamentName] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [seedNumber, setSeedNumber] = useState<number | ''>('');

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const importedPlayers: Player[] = jsonData.map((row: any, index: number) => {
          // Support various column name variations
          const name = row.Name || row.name || row.NAME || row['Player Name'] || row['player name'] || '';
          const seed = row.Seed || row.seed || row.SEED || undefined;

          return {
            id: `player-${Date.now()}-${index}`,
            name: String(name).trim(),
            seed: seed ? parseInt(String(seed)) : undefined,
          };
        }).filter(p => p.name); // Filter out empty names

        if (importedPlayers.length === 0) {
          alert('No valid players found in the Excel file. Please ensure you have a "Name" column.');
          return;
        }

        // Validate unique seeds
        const seeds = importedPlayers.filter(p => p.seed).map(p => p.seed);
        const uniqueSeeds = new Set(seeds);
        if (seeds.length !== uniqueSeeds.size) {
          alert('Warning: Duplicate seed numbers found in the imported file. Please check your data.');
        }

        setPlayers(importedPlayers);
        alert(`Successfully imported ${importedPlayers.length} players!`);
      } catch (error) {
        console.error('Error parsing Excel file:', error);
        alert('Error reading Excel file. Please ensure it is a valid .xlsx or .xls file.');
      }
    };

    reader.readAsBinaryString(file);
    // Reset file input
    e.target.value = '';
  };

  const exportTemplate = () => {
    const template = [
      { Name: 'Example Player 1', Seed: 1 },
      { Name: 'Example Player 2', Seed: 2 },
      { Name: 'Example Player 3', Seed: '' },
      { Name: 'Example Player 4', Seed: '' },
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Players');
    XLSX.writeFile(wb, 'player_import_template.xlsx');
  };

  const addPlayer = () => {
    if (!newPlayerName.trim()) return;

    const player: Player = {
      id: `player-${Date.now()}-${Math.random()}`,
      name: newPlayerName.trim(),
      seed: seedNumber === '' ? undefined : seedNumber,
    };

    setPlayers([...players, player]);
    setNewPlayerName('');
    setSeedNumber('');
  };

  const removePlayer = (id: string) => {
    setPlayers(players.filter(p => p.id !== id));
  };

  const createTournament = () => {
    if (!tournamentName.trim()) {
      alert('Please enter a tournament name');
      return;
    }

    if (players.length < 2) {
      alert('At least 2 players are required');
      return;
    }

    // Validate seeds are unique if provided
    const seeds = players.filter(p => p.seed).map(p => p.seed);
    const uniqueSeeds = new Set(seeds);
    if (seeds.length !== uniqueSeeds.size) {
      alert('Seed numbers must be unique');
      return;
    }

    const tournament = generateDraw(tournamentName, players);
    onCreateTournament(tournament);
  };

  const loadSampleData = () => {
    setTournamentName('City Championship 2025');
    setPlayers([
      { id: 'p1', name: 'John Smith', seed: 1 },
      { id: 'p2', name: 'Sarah Johnson', seed: 2 },
      { id: 'p3', name: 'Mike Chen', seed: 3 },
      { id: 'p4', name: 'Emily Davis', seed: 4 },
      { id: 'p5', name: 'David Wilson', seed: undefined },
      { id: 'p6', name: 'Lisa Anderson', seed: undefined },
      { id: 'p7', name: 'Tom Martinez', seed: undefined },
      { id: 'p8', name: 'Anna Taylor', seed: undefined },
      { id: 'p9', name: 'Chris Brown', seed: undefined },
      { id: 'p10', name: 'Jessica Lee', seed: undefined },
    ]);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
        Tournament Setup
      </h2>

      {/* Tournament Name */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
          Tournament Name
        </label>
        <input
          type="text"
          value={tournamentName}
          onChange={(e) => setTournamentName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          placeholder="e.g., City Championship 2025"
        />
      </div>

      {/* Add Player Section */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
          Add Players
        </h3>
        
        {/* Import/Export Section */}
        <div className="flex gap-2 mb-4 pb-4 border-b border-gray-300 dark:border-gray-600">
          <label className="flex-1 cursor-pointer">
            <div className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-center">
              📂 Import from Excel
            </div>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
          <button
            onClick={exportTemplate}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            title="Download Excel template"
          >
            📥 Download Template
          </button>
        </div>

        <div className="flex gap-3 mb-3">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
            placeholder="Player name"
          />
          <input
            type="number"
            value={seedNumber}
            onChange={(e) => setSeedNumber(e.target.value === '' ? '' : parseInt(e.target.value))}
            onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
            className="w-24 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
            placeholder="Seed"
            min="1"
          />
          <button
            onClick={addPlayer}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Add
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          💡 Import Excel with columns: <strong>Name</strong> and <strong>Seed</strong> (optional). Or add players manually.
        </p>
      </div>

      {/* Players List */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Players ({players.length})
          </h3>
          <button
            onClick={loadSampleData}
            className="text-sm px-4 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-300 dark:hover:bg-gray-500 transition"
          >
            Load Sample
          </button>
        </div>
        {players.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No players added yet. Add at least 2 players to create a draw.
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex justify-between items-center p-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {player.seed && (
                    <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded">
                      SEED {player.seed}
                    </span>
                  )}
                  <span className="text-gray-800 dark:text-white">{player.name}</span>
                </div>
                <button
                  onClick={() => removePlayer(player.id)}
                  className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Draw Info */}
      {players.length >= 2 && (
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
            📊 Draw Information
          </h4>
          <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
            <li>• Players: {players.length}</li>
            <li>• Bracket Size: {Math.pow(2, Math.ceil(Math.log2(players.length)))}</li>
            <li>• Byes: {Math.pow(2, Math.ceil(Math.log2(players.length))) - players.length}</li>
            <li>• Rounds: {Math.ceil(Math.log2(players.length))}</li>
          </ul>
        </div>
      )}

      {/* Create Button */}
      <button
        onClick={createTournament}
        disabled={players.length < 2 || !tournamentName.trim()}
        className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
      >
        Create Tournament Draw
      </button>
    </div>
  );
}
