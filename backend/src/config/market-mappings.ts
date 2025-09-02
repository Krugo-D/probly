import { ManualMarketMapping } from '../markets/market-aggregation.service';

/**
 * Market Configuration File
 * 
 * This file contains all the manually configured prediction markets that the system will aggregate.
 * 
 * HOW TO ADD A NEW MARKET:
 * 1. Find the specific market IDs on each platform:
 *    - Kalshi: Find the ticker (e.g., KXBTCMAXY-25-DEC31-124999.99)
 *    - Polymarket: Find the market slug from the URL
 *    - Manifold: Find the market ID from the URL
 *    - Zephyr: Find the market ID from the URL (format: "123-market-title")
 * 
 * 2. Add a new mapping object with those exact IDs
 * 3. The system will automatically fetch and update these markets every 5 minutes
 * 
 * MARKET TYPES:
 * - standard: Regular binary markets (default)
 * - series: Kalshi series markets (requires playerName)
 * - multi-outcome: Polymarket multi-outcome markets (requires playerName)
 * 
 * CURRENT MARKETS:
 */

export const marketMappings: ManualMarketMapping[] = [
  {
    id: 'bitcoin-130k-2025',
    title: 'Bitcoin >$130k in 2025',
    description: 'Will Bitcoin reach $130,000 in 2025?',
    platforms: {
      manifold: { marketId: 'ONAgpzSqqz' },
      polymarket: { marketId: 'will-bitcoin-reach-130000-by-december-31-2025-911-832' },
    },
  },
  {
    id: 'ukraine-ceasefire-2025',
    title: 'Ukraine-Russia Ceasefire in 2025',
    description: 'Will there be a ceasefire between Ukraine and Russia in 2025?',
    platforms: {
      polymarket: { marketId: 'russia-x-ukraine-ceasefire-in-2025' },
      zephyr: { marketId: '172-ukraine-and-russia-ceasefire-in-2025' }, // Real market: https://zephyr.digital/markets/view/172-ukraine-and-russia-ceasefire-in-2025/
      // manifold: { marketId: 'hcSQssEN0S' }, // Too specific - October 15 deadline
    },
  },
  {
    id: 'sinner-us-open-2025',
    title: 'Jannik Sinner Wins 2025 US Open',
    description: 'Will Jannik Sinner win the 2025 US Open Men\'s Singles tournament?',
    platforms: {
      kalshi: { marketId: 'KXUSOMENSINGLES', type: 'series', playerName: 'Jannik Sinner' }, // Real series: https://kalshi.com/markets/kxusomensingles/us-open-mens-singles
      zephyr: { marketId: '428-will-jannik-sinner-win-the-2025-us-open' }, // Real market: https://zephyr.digital/markets/view/428-will-jannik-sinner-win-the-2025-us-open/
      polymarket: { marketId: 'will-jannik-sinner-win-the-2025-us-open' }, // Jannik Sinner individual market: https://polymarket.com/event/2025-us-open-winner-m
    },
  },
  {
    id: 'trump-2024-election',
    title: 'Trump Wins 2024 US Presidential Election',
    description: 'Will Donald Trump win the 2024 US Presidential Election?',
    platforms: {
      polymarket: { marketId: 'trump-win-2024' },
      kalshi: { marketId: 'KXPRESIDENT', type: 'series', playerName: 'Donald Trump' },
      manifold: { marketId: 'trump-2024-election' },
    },
  },
  {
    id: 'ethereum-10k-2025',
    title: 'Ethereum >$10k in 2025',
    description: 'Will Ethereum reach above $10,000 in 2025?',
    platforms: {
      polymarket: { marketId: 'will-ethereum-reach-10000-by-december-31-2025' },
      manifold: { marketId: 'ethereum-10k-2025' },
    },
  },
  {
    id: 'lakers-nba-championship-2025',
    title: 'Lakers Win 2025 NBA Championship',
    description: 'Will the Los Angeles Lakers win the 2025 NBA Championship?',
    platforms: {
      polymarket: { marketId: 'lakers-nba-championship-2025' },
      kalshi: { marketId: 'KXNBA', type: 'series', playerName: 'Los Angeles Lakers' },
    },
  },

  // 🚀 ADD NEW MARKETS BELOW:
  // 
  // Example Bitcoin $150k market:
  // {
  //   id: 'bitcoin-150k-2025',
  //   title: 'Bitcoin >$150k in 2025', 
  //   description: 'Will Bitcoin reach above $150,000 in 2025?',
  //   platforms: {
  //     kalshi: { marketId: 'SPECIFIC_KALSHI_TICKER' },
  //     polymarket: { marketId: 'specific-polymarket-slug' },
  //     manifold: { marketId: 'ManifoldMarketId' },
  //     zephyr: { marketId: 'zephyr-market-id' },
  //   },
  // },
  //
  // Example Tennis series market:
  // {
  //   id: 'djokovic-wimbledon-2025',
  //   title: 'Novak Djokovic Wins 2025 Wimbledon',
  //   description: 'Will Novak Djokovic win the 2025 Wimbledon Men\'s Singles?',
  //   platforms: {
  //     kalshi: { marketId: 'WIMBLEDON_SERIES_TICKER', type: 'series', playerName: 'Novak Djokovic' },
  //     polymarket: { marketId: 'djokovic-wimbledon-individual-market' },
  //     zephyr: { marketId: '999-djokovic-wimbledon-2025' },
  //   },
  // },
];
