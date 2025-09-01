import '@/App.css';
import '@/index.css';
import '@/components/Header.css';
import '@/components/Footer.css';
import '@/components/MarketComparisonTable.css';
import '@/components/MarketRow.css';
import '@/components/PlatformOdds.css';
import type { AppProps } from 'next/app';

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}