# Probly

> Side project from August 2025. A prototype, not maintained.

A universal prediction market index that aggregates real-time data from multiple prediction market platforms (Kalshi, Polymarket, Manifold, Zephyr) and displays them in a standardized, searchable format.

## Project Structure

```
probly/
├── backend/                 # NestJS API server
│   ├── src/
│   │   ├── platform-services/  # Universal platform API integration
│   │   ├── markets/            # Market endpoints and controllers
│   │   ├── database/           # PostgreSQL schema and entities
│   │   └── main.ts             # Application entry point
│   └── package.json
├── frontend/                # Next.js frontend application
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/             # Next.js pages
│   │   └── services/          # API service layer
│   └── package.json
├── package.json             # Root package.json with workspaces
└── README.md
```

## Features

- **Universal Market Index**: Fetch and standardize markets from multiple platforms
- **Real-time API Integration**: Direct integration with platform APIs (no web scraping)
- **Cross-platform Search**: Search markets across all platforms simultaneously
- **Standardized Data Format**: All platforms return data in consistent format
- **PostgreSQL Database**: Robust database for market storage and analysis
- **Performance Tracking**: CAPS (Conviction-Adjusted Prediction Score) algorithm

## Tech Stack

- **Backend**: NestJS, TypeScript, PostgreSQL, TypeORM
- **Frontend**: Next.js, React, TypeScript
- **Deployment**: Railway (backend), Vercel (frontend)
- **Package Manager**: Yarn workspaces

## Development

### Prerequisites

- Node.js >= 20.18.1
- Yarn
- PostgreSQL (for local development)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd probly
   ```

2. **Install dependencies**
   ```bash
   yarn install:all
   ```

3. **Start development servers**
   ```bash
   yarn dev
   ```

   This will start:
   - Backend on http://localhost:4001
   - Frontend on http://localhost:4000

### API Endpoints

- `GET /markets/universal/test` - Test universal market index
- `GET /markets/universal/search/:query` - Search markets across platforms
- `POST /markets/universal/sync` - Manual market sync

## Deployment

### Backend (Railway)

The backend is automatically deployed to Railway when pushing to the main branch.

### Frontend (Vercel)

The frontend is automatically deployed to Vercel when pushing to the main branch.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is private and proprietary.
