# PredictionHub

A prediction market odds comparison platform that aggregates data from multiple prediction market platforms (Kalshi, Polymarket) and displays them side-by-side for easy comparison.

## Features

- **Real-time Market Data**: Fetches current odds and volume from Kalshi and Polymarket APIs
- **Odds Comparison**: Side-by-side comparison of Yes/No outcomes across platforms
- **Best Odds Highlighting**: Automatically highlights the best available odds
- **Volume Display**: Shows trading volume for each platform with formatted display
- **Direct Links**: Click through to place bets on your preferred platform
- **Auto-refresh**: Updates every 5 minutes to keep data current

## Architecture

- **Monorepo Structure**: Single repository with frontend and backend
- **Backend**: NestJS API with TypeScript
- **Frontend**: React with TypeScript
- **Data Sources**: Kalshi API and Polymarket Gamma API
- **Manual Market Mapping**: Configure which markets to compare

## Prerequisites

- Node.js 18+ 
- Yarn package manager
- Docker (optional, for Redis)

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
yarn install

# Install all workspace dependencies
yarn install:all
```

### 2. Start Development Servers

```bash
# Start both backend and frontend
yarn dev

# Or start individually:
yarn dev:backend    # Backend on port 3001
yarn dev:frontend   # Frontend on port 3000
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## Project Structure

```
predictionhub/
├── backend/                 # NestJS API server
│   ├── src/
│   │   ├── platforms/      # Platform-specific services
│   │   ├── markets/        # Market aggregation logic
│   │   └── main.ts         # Application entry point
│   └── package.json
├── frontend/                # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   └── App.tsx         # Main app component
│   └── package.json
├── shared/                  # Shared types and utilities
│   └── types/
└── package.json             # Root workspace config
```

## Adding New Markets

To add new markets for comparison, edit the `marketMappings` array in `backend/src/markets/market-aggregation.service.ts`:

```typescript
private readonly marketMappings: ManualMarketMapping[] = [
  {
    id: 'bitcoin-150k-2025',
    title: 'Bitcoin >$150k in 2025',
    description: 'Will Bitcoin reach above $150,000 in 2025?',
    platforms: {
      kalshi: { marketId: 'kxbtcmaxy' },
      polymarket: { marketId: 'what-price-will-bitcoin-hit-in-2025' },
    },
  },
  // Add your new market here
  {
    id: 'your-market-id',
    title: 'Your Market Title',
    description: 'Market description',
    platforms: {
      kalshi: { marketId: 'kalshi-market-id' },
      polymarket: { marketId: 'polymarket-market-id' },
    },
  },
];
```

## API Endpoints

### Backend API

- `GET /markets` - Get all configured markets with current odds
- `GET /markets/:id` - Get specific market details

### Data Sources

- **Kalshi**: https://api.elections.kalshi.com/trade-api/v2
- **Polymarket**: https://gamma-api.polymarket.com

## Development

### Backend Development

```bash
cd backend
yarn start:dev      # Start with hot reload
yarn build          # Build for production
yarn test           # Run tests
```

### Frontend Development

```bash
cd frontend
yarn start          # Start development server
yarn build          # Build for production
yarn test           # Run tests
```

### Adding New Platforms

To add support for new prediction market platforms:

1. Create a new service implementing the platform interface
2. Add it to the platform registry
3. Update the market aggregation logic
4. Add platform-specific styling to the frontend

## Configuration

The application uses environment variables for configuration. Create a `.env` file in the backend directory:

```env
NODE_ENV=development
PORT=3001
```

## Deployment

### Production Build

```bash
# Build both applications
yarn build

# The built applications will be in:
# - backend/dist/
# - frontend/build/
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is proprietary software.

## Support

For questions or issues, please open an issue in the repository.
