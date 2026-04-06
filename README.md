# UNO - Premium Gaming Platform

🎮 **[Play Now - Live Demo](https://rushikesh-kloop.github.io/uno-gaming-platform/)**

A fully functional, modern UNO gaming platform with real-time multiplayer, AI opponents, and stunning animations. **100% free, no paywalls, no subscriptions.**

## Features

- **Real-time Multiplayer** - Create/join rooms with unique codes, play with friends via WebSockets
- **AI Opponents** - Three difficulty levels (Easy, Medium, Hard) with strategic play
- **Full UNO Rules** - Skip, Reverse, Draw Two, Wild, Wild Draw Four, stacking, UNO call/challenge
- **Premium Animations** - Framer Motion-powered card animations, transitions, and micro-interactions
- **Sound Effects** - Web Audio API synthesized sounds (toggleable)
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Quick Play** - One-click game vs AI opponents

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand
- **Backend**: Node.js, Express, Socket.io
- **Build**: Vite

## Getting Started

```bash
# Install all dependencies
npm run install:all

# Run development servers (client + server)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

- Client runs on `http://localhost:5173`
- Server runs on `http://localhost:3001`

## Project Structure

```
├── client/          # React frontend
│   ├── src/
│   │   ├── components/  # UI components (cards, board, overlays)
│   │   ├── pages/       # Home, Lobby, Game pages
│   │   ├── App.tsx      # Root component with routing
│   │   ├── store.ts     # Zustand state management
│   │   ├── socket.ts    # Socket.io client
│   │   └── sounds.ts    # Web Audio sound effects
│   └── ...
├── server/          # Node.js backend
│   └── src/
│       ├── index.ts        # Express + Socket.io server
│       └── roomManager.ts  # Game room management
└── shared/          # Shared game logic
    ├── types.ts       # TypeScript types
    ├── gameEngine.ts  # UNO rule engine
    └── aiEngine.ts    # AI opponent logic
```

## How to Play

1. Enter your name and choose an avatar
2. Create a room or join with a code
3. Add AI opponents or invite friends
4. Play UNO with standard rules!
