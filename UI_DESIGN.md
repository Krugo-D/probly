# Probly UI Design - Universal Market Index

## Overview
Advanced search and filter interface for discovering and comparing prediction markets across all platforms.

## Page Structure

### 1. Homepage - Market Discovery
```
┌─────────────────────────────────────────────────────────────┐
│ Header: Probly Logo | Search Bar | Filters | Performance   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 🔍 Search Markets                                          │
│ [Search input with autocomplete]                           │
│                                                             │
│ 📊 Quick Stats                                             │
│ Total Markets: 15,432 | Active: 8,921 | Resolved: 6,511   │
│                                                             │
│ 🏷️ Popular Categories                                       │
│ [Politics] [Sports] [Crypto] [Entertainment] [War] [Tech] │
│                                                             │
│ 🔥 Trending Markets                                        │
│ [Card 1] [Card 2] [Card 3] [Card 4]                       │
│                                                             │
│ 📈 Arbitrage Opportunities                                 │
│ [Identical markets across platforms]                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2. Search Results Page
```
┌─────────────────────────────────────────────────────────────┐
│ Filters Sidebar                    │ Results Area          │
│                                    │                       │
│ 🏷️ Categories                      │ Sort: [Relevance] ▼   │
│ ☐ Politics                         │                       │
│ ☐ Sports                          │ [Market Card 1]        │
│ ☐ Crypto                          │ Title: "Trump wins..." │
│ ☐ Entertainment                   │ Platforms: [P] [K] [M]│
│ ☐ War                             │ Volume: 2.5M           │
│ ☐ Tech                            │                       │
│                                    │ [Market Card 2]       │
│ 🏢 Platforms                       │ Title: "Bitcoin..."   │
│ ☐ Polymarket                      │ Platforms: [P] [M]    │
│ ☐ Kalshi                          │ Volume: 1.8M           │
│ ☐ Manifold                        │                       │
│ ☐ Zephyr                          │ [Load More]            │
│                                    │                       │
│ 📅 Date Range                     │                       │
│ From: [Date Picker]               │                       │
│ To: [Date Picker]                 │                       │
│                                    │                       │
│ 💰 Volume Range                   │                       │
│ Min: [Input] Max: [Input]          │                       │
│                                    │                       │
│ 🔄 Status                         │                       │
│ ☐ Active                          │                       │
│ ☐ Resolved                        │                       │
│                                    │                       │
└─────────────────────────────────────────────────────────────┘
```

### 3. Market Detail Page
```
┌─────────────────────────────────────────────────────────────┐
│ Market Title: "Trump Wins 2024 Presidential Election"       │
│ Category: Politics > Elections > US Presidential           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 📊 Market Overview                                          │
│ Description: Will Donald Trump win the 2024...            │
│ Created: Jan 15, 2024 | Closes: Nov 5, 2024               │
│ Total Volume: $15.2M | Total Trades: 45,231               │
│                                                             │
│ 🏢 Platform Comparison                                       │
│ ┌─────────────┬─────────────┬─────────────┬─────────────┐   │
│ │ Polymarket  │ Kalshi      │ Manifold    │ Zephyr      │   │
│ ├─────────────┼─────────────┼─────────────┼─────────────┤   │
│ │ Yes: 65¢    │ Yes: 62¢    │ Yes: 68¢    │ -           │   │
│ │ No: 35¢     │ No: 38¢     │ No: 32¢     │ -           │   │
│ │ Vol: 8.2M   │ Vol: 3.1M   │ Vol: 2.8M   │ -           │   │
│ │ [Bet Now]   │ [Bet Now]   │ [Bet Now]   │ -           │   │
│ └─────────────┴─────────────┴─────────────┴─────────────┘   │
│                                                             │
│ 🎯 Arbitrage Alert                                          │
│ ⚠️ 6¢ spread between Manifold (68¢) and Kalshi (62¢)      │
│                                                             │
│ 📈 Similar Markets                                          │
│ [Related market cards]                                      │
│                                                             │
│ 📊 Historical Performance                                   │
│ Platform accuracy for similar markets                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4. Performance Dashboard
```
┌─────────────────────────────────────────────────────────────┐
│ Performance Dashboard                                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 🏆 Platform Leaderboard                                     │
│ ┌─────────────┬─────────────┬─────────────┬─────────────┐   │
│ │ Platform    │ CAPS Score  │ Markets     │ Accuracy    │   │
│ ├─────────────┼─────────────┼─────────────┼─────────────┤   │
│ │ Polymarket  │ 87.5 ⭐⭐⭐   │ 1,250      │ 90.0%       │   │
│ │ Kalshi      │ 82.3 ⭐⭐     │ 890        │ 88.5%       │   │
│ │ Manifold    │ 79.1 ⭐⭐     │ 2,340      │ 85.2%       │   │
│ │ Zephyr      │ 75.8 ⭐      │ 456        │ 82.1%       │   │
│ └─────────────┴─────────────┴─────────────┴─────────────┘   │
│                                                             │
│ 📊 Performance Trends                                       │
│ [Line chart showing CAPS scores over time]                 │
│                                                             │
│ 🎯 High Conviction Mistakes                                 │
│ Recent markets where platforms were very wrong              │
│                                                             │
│ 📈 Category Performance                                     │
│ How platforms perform in different categories              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Key Features

### 1. Advanced Search
- **Full-text search** across titles, descriptions, tags
- **Autocomplete** with popular searches
- **Fuzzy matching** for typos
- **Search suggestions** based on user behavior

### 2. Smart Filtering
- **Category filters**: Politics, Sports, Crypto, etc.
- **Platform filters**: Polymarket, Kalshi, Manifold, etc.
- **Date range**: Created, closes, resolved
- **Volume range**: Min/max trading volume
- **Status**: Active, resolved, closing soon
- **Price range**: Current odds range

### 3. Market Cards
```
┌─────────────────────────────────────────┐
│ Bitcoin >$100k in 2025                 │
│ Politics > Crypto                      │
│                                         │
│ 🏢 [P] [K] [M] [Z]                     │
│ 💰 Volume: 2.5M                        │
│ 📅 Closes: Dec 31, 2025                │
│                                         │
│ Best Yes: 62¢ (Manifold)               │
│ Best No: 43¢ (Polymarket)              │
│                                         │
│ ⚠️ Arbitrage: 6¢ spread                │
│ [View Details] [Compare]                │
└─────────────────────────────────────────┘
```

### 4. Arbitrage Detection
- **Real-time alerts** for price differences
- **Spread calculation** between platforms
- **Risk assessment** for arbitrage opportunities
- **Historical arbitrage** tracking

### 5. Performance Tracking
- **CAPS scores** for all platforms
- **Historical accuracy** trends
- **Conviction penalty** visualization
- **Category-specific** performance

### 6. Mobile Responsive
- **Touch-friendly** interface
- **Swipe gestures** for navigation
- **Optimized cards** for mobile viewing
- **Progressive Web App** features

## Technical Implementation

### Frontend Framework
- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations

### State Management
- **Zustand** for global state
- **React Query** for server state
- **Local storage** for user preferences

### Performance
- **Virtual scrolling** for large lists
- **Lazy loading** for images and data
- **Debounced search** for performance
- **Caching** with SWR

### Real-time Updates
- **WebSocket** for live market data
- **Server-sent events** for notifications
- **Background sync** for offline support

## User Experience

### 1. Onboarding
- **Interactive tutorial** for new users
- **Sample searches** to demonstrate features
- **Progressive disclosure** of advanced features

### 2. Personalization
- **Saved searches** and filters
- **Watchlist** for favorite markets
- **Custom alerts** for price changes
- **Dark/light mode** toggle

### 3. Accessibility
- **Screen reader** support
- **Keyboard navigation**
- **High contrast** mode
- **Font size** adjustment

### 4. Performance
- **< 2 second** page load times
- **< 100ms** search response
- **Smooth animations** (60fps)
- **Offline support** for basic features
