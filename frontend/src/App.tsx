import { useEffect, useState } from 'react';
import './App.css';
import MarketComparisonTable from './components/MarketComparisonTable';
import { fetchMarkets } from './services/api';

export interface Market {
  id: string;
  title: string;
  description: string;
  platforms: PlatformMarket[];
  bestYesOdds: PlatformMarket;
  bestNoOdds: PlatformMarket;
  totalVolume: number;
}

export interface PlatformMarket {
  id: string;
  title: string;
  yesPrice: number; // in cents
  noPrice: number; // in cents
  volume: number;
  platform: string;
  url: string;
  lastUpdated: Date;
}

function App() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    loadMarkets();
    
    // Refresh every 5 minutes
    const interval = setInterval(loadMarkets, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const loadMarkets = async () => {
    try {
      setLoading(true);
      const response = await fetchMarkets();
      setMarkets(response.markets);
      setLastUpdate(response.lastUpdate);
      setError(null);
    } catch (err) {
      setError('Failed to load markets. Please try again later.');
      console.error('Error loading markets:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && markets.length === 0) {
    return (
      <div className="App">
        <header className="App-header">
          <h1>PredictionHub</h1>
          <p>Loading markets...</p>
        </header>
      </div>
    );
  }

  if (error) {
    return (
      <div className="App">
        <header className="App-header">
          <h1>PredictionHub</h1>
          <p className="error">{error}</p>
          <button onClick={loadMarkets} className="retry-button">
            Retry
          </button>
        </header>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>PredictionHub</h1>
        <p>Compare Prediction Market Odds</p>
        {lastUpdate && (
          <p className="last-update">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        )}
      </header>
      
      <main className="App-main">
        <MarketComparisonTable markets={markets} />
      </main>
    </div>
  );
}

export default App;
