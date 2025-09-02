# Multi-Agent Development Setup

## Overview
This project is configured for multi-agent development where multiple Cursor workspaces can run simultaneously without port conflicts.

## Port Management

### Default Ports (GitHub)
- Frontend: `3000` (Next.js default)
- Backend: `3001` (NestJS default)

### Local Development Ports (Gitignored)
- Frontend: `4000` (via `.env.local`)
- Backend: `4001` (via `.env`)

## Usage

### Option 1: Use Local Environment Files
```bash
# The .env files are already created and gitignored
yarn dev
# Frontend: http://localhost:4000
# Backend: http://localhost:4001
```

### Option 2: Use Port Management Script
```bash
# Start with default ports (4000, 4001)
./scripts/dev-ports.sh

# Start with custom ports
./scripts/dev-ports.sh "my-project" 5000 5001
```

### Option 3: Manual Port Override
```bash
# Override ports for this session
PORT=5001 NEXT_PUBLIC_API_URL=http://localhost:5001 yarn dev
```

## Multi-Agent Workflow

1. **Clone workspace for each agent**
2. **Create local `.env` files** with unique ports
3. **Run development servers** without conflicts
4. **Merge changes** when ready

## Port Ranges for Different Agents

| Agent | Frontend | Backend | Usage |
|-------|----------|---------|-------|
| probly | 4000 | 4001 | Main project |
| agent-1 | 5000 | 5001 | Feature A |
| agent-2 | 6000 | 6001 | Feature B |
| agent-3 | 7000 | 7001 | Feature C |

## Environment Files

### Backend (.env)
```
PORT=4001
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:4001
```

**Note:** These files are gitignored and won't be pushed to GitHub.
