import Footer from '@/components/Footer';
import Header from '@/components/Header';
import MarketComparisonTable from '@/components/MarketComparisonTable';
import { fetchMarkets } from '@/services/api';
import { Market } from '@/types';
import { GetStaticProps } from 'next';
import Head from 'next/head';
import { useState } from 'react';

interface HomeProps {
  initialMarkets: Market[];
  lastUpdate: string;
}

export default function Home({ initialMarkets, lastUpdate }: HomeProps) {
  const [markets, setMarkets] = useState<Market[]>(initialMarkets);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMarkets = async () => {
    try {
      setLoading(true);
      const response = await fetchMarkets();
      setMarkets(response.markets);
      setError(null);
    } catch (err) {
      setError('Failed to load markets. Please try again later.');
      console.error('Error loading markets:', err);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="App">
        <Head>
          <title>Probly - Compare Prediction Market Odds</title>
          <meta name="description" content="Compare prediction market odds across Kalshi, Polymarket, Manifold, and Zephyr platforms" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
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
      <Head>
        <title>Probly - Compare Prediction Market Odds</title>
        <meta name="description" content="Compare prediction market odds across Kalshi, Polymarket, Manifold, and Zephyr platforms" />
        <meta name="keywords" content="prediction markets, betting odds, Kalshi, Polymarket, Manifold, Zephyr" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <Header />
      
      <main className="App-main">
        <div className="page-header">
          <h2>Compare Prediction Market Odds</h2>
          {lastUpdate && (
            <p className="last-update">
              Last updated: {new Date(lastUpdate).toLocaleTimeString()}
            </p>
          )}
          {loading && <p>Refreshing...</p>}
        </div>
        
        <MarketComparisonTable markets={markets} />
      </main>
      
      <Footer />
    </div>
  );
}

// This function runs at build time and every 5 minutes
export const getStaticProps: GetStaticProps = async () => {
  try {
    const response = await fetchMarkets();
    
    return {
      props: {
        initialMarkets: response.markets,
        lastUpdate: response.lastUpdate ? response.lastUpdate.toISOString() : new Date().toISOString(),
      },
      // Regenerate the page every 5 minutes (300 seconds)
      revalidate: 300,
    };
  } catch (error) {
    console.error('Error fetching markets:', error);
    
    return {
      props: {
        initialMarkets: [],
        lastUpdate: new Date().toISOString(),
      },
      // Try again in 1 minute if there's an error
      revalidate: 60,
    };
  }
};