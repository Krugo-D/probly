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
    id: 'bitcoin-100k-2025',
    title: 'Bitcoin >$100k in 2025',
    description: 'Will Bitcoin reach above $100,000 in 2025?',
    platforms: {
      polymarket: { marketId: 'will-bitcoin-reach-100000-by-december-31-2025' },
      manifold: { marketId: 'bitcoin-100k-2025' },
    },
  },
  {
    id: 'ethereum-3k-2025',
    title: 'Ethereum >$3k in 2025',
    description: 'Will Ethereum reach above $3,000 in 2025?',
    platforms: {
      polymarket: { marketId: 'will-ethereum-reach-3000-by-december-31-2025' },
      manifold: { marketId: 'ethereum-3k-2025' },
    },
  },
  {
    id: 'super-bowl-2025',
    title: 'Kansas City Chiefs Win Super Bowl 2025',
    description: 'Will the Kansas City Chiefs win Super Bowl LIX in 2025?',
    platforms: {
      polymarket: { marketId: 'super-bowl-2025-winner' },
      kalshi: { marketId: 'KXSUPERBOWL', type: 'series', playerName: 'Kansas City Chiefs' },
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
