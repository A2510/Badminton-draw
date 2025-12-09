# Badminton Tournament Draw Generator

A modern Next.js application for creating and managing knockout tournament draws for badminton competitions, following official tournament rules.

## Features

### 🎯 Tournament Rules Compliance
- **Power of 2 Brackets**: Automatically creates brackets sized to the next power of 2 (4, 8, 16, 32, etc.)
- **Seeding System**: Proper seeding placement with seeds 1-2 in opposite ends, 3-4 in quarters
- **Automatic Byes**: Seeded players receive byes first, placed strategically in the draw
- **Match Progression**: Winners automatically advance to next round

### 🏸 Core Functionality
- Create tournament with custom name and any number of players
- Assign seed numbers to top players for favorable draw positions
- Interactive bracket visualization showing all rounds
- Enter match scores with game-by-game results
- Automatic winner detection based on scores
- Real-time bracket updates as matches complete
- Champion display when tournament concludes

### 💻 User Interface
- Clean, modern design with dark mode support
- Responsive layout for all screen sizes
- Intuitive score entry modal
- Visual indicators for seeded players, winners, and byes
- Export tournament data as JSON
- Print-friendly bracket view

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Navigate to the project directory:
```bash
cd "d:\badminton draw"
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Creating a Tournament

1. **Enter Tournament Name**: Give your tournament a descriptive name
2. **Add Players**: 
   - Enter player names one by one
   - Optionally assign seed numbers to top players (1, 2, 3, 4, etc.)
   - Use "Load Sample" for quick testing with sample data
3. **Review Draw Information**: Check the bracket size, number of byes, and rounds
4. **Create Draw**: Click "Create Tournament Draw" to generate the bracket

### Managing Matches

1. **View Bracket**: See all rounds from first round to finals
2. **Enter Results**: Click "Enter Result" on any active match
3. **Add Scores**: 
   - Enter points for each game (best of 3)
   - Add additional games if needed
   - Winner is automatically calculated
4. **Submit**: Results are saved and winner advances automatically

### Draw Rules

The application follows standard badminton tournament draw rules:

- **Bracket Size**: Always a power of 2 (4, 8, 16, 32, 64)
- **Seeding Positions**:
  - Seed 1: Top of draw
  - Seed 2: Bottom of draw
  - Seed 3-4: Quarter positions
  - Seed 5-8: Eighth positions
  - And so on...
- **Byes**: Placed to give seeded players byes first
- **Automatic Advancement**: Players with byes automatically advance to next round

## Project Structure

```
badminton-draw/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main page component
│   └── globals.css         # Global styles
├── components/
│   ├── TournamentSetup.tsx # Tournament creation form
│   ├── TournamentBracket.tsx # Bracket visualization
│   ├── MatchCard.tsx       # Individual match display
│   └── ScoreModal.tsx      # Score entry modal
├── lib/
│   └── drawGenerator.ts    # Draw generation logic
├── types/
│   └── tournament.ts       # TypeScript interfaces
└── package.json
```

## Technologies Used

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **React Hooks**: State management and effects

## Build for Production

```bash
npm run build
npm start
```

## Features Roadmap

Future enhancements could include:
- Double elimination brackets
- Group stage support
- Player statistics tracking
- PDF export of brackets
- Multiple tournament management
- Team/doubles events
- Live score updates

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.
