import { useEffect, useState } from 'react';
import './App.css';
import Header from './components/Header';
import Footer from './components/Footer';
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
  isResolved?: boolean; // true if market is resolved
  resolvedOutcome?: 'yes' | 'no'; // which outcome won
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
        <Header />
        <main className="App-main">
          <div className="loading-container">
            <h2>Loading markets...</h2>
            <div className="loading-spinner"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="App">
        <Header />
        <main className="App-main">
          <div className="error-container">
            <h2>Error</h2>
            <p className="error">{error}</p>
            <button onClick={loadMarkets} className="retry-button">
              Retry
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      
      <main className="App-main">
        <div className="page-header">
          <h2>Compare Prediction Market Odds</h2>
          {lastUpdate && (
            <p className="last-update">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </p>
          )}
        </div>
        
        <MarketComparisonTable markets={markets} />
      </main>
      
      <Footer />
    </div>
  );
}

export default App;
