# Probly Performance Scoring Algorithm

## Overview
Custom scoring algorithm that penalizes platforms more harshly for high-conviction wrong predictions.

## Score Name: **"Conviction-Adjusted Prediction Score" (CAPS)**

### Formula
```
CAPS = Base_Score - Conviction_Penalty + Volume_Bonus + Consistency_Bonus
```

## Detailed Algorithm

### 1. Base Score (0-100)
```
Base_Score = (Correct_Predictions / Total_Predictions) * 100
```

### 2. Conviction Penalty (0-50)
The penalty increases exponentially with conviction level:

```
Conviction_Penalty = Wrong_Predictions_Weight * Conviction_Multiplier

Where:
- Wrong_Predictions_Weight = (Wrong_Predictions / Total_Predictions) * 50
- Conviction_Multiplier = 1 + (Average_Wrong_Conviction - 0.5) * 2

Conviction levels:
- 0.5 (50%): No penalty multiplier (1.0x)
- 0.7 (70%): 1.4x penalty
- 0.8 (80%): 1.6x penalty  
- 0.9 (90%): 1.8x penalty
- 0.95 (95%): 2.0x penalty
```

### 3. Volume Bonus (0-10)
Rewards platforms with high trading volume:
```
Volume_Bonus = min(Total_Volume / 1M, 10)
```

### 4. Consistency Bonus (0-5)
Rewards consistent performance over time:
```
Consistency_Bonus = min(Streak_Length / 10, 5)
```

## Example Calculations

### Example 1: High Conviction Wrong Prediction
**Platform A**: 90% confident Trump wins, Trump loses
- Base Score: 80% (8/10 correct)
- Conviction Penalty: 20 * 1.8 = 36
- Volume Bonus: 5 (5M volume)
- Consistency Bonus: 3 (30 correct streak)
- **CAPS = 80 - 36 + 5 + 3 = 52**

### Example 2: Low Conviction Wrong Prediction  
**Platform B**: 55% confident Biden wins, Biden loses
- Base Score: 80% (8/10 correct)
- Conviction Penalty: 20 * 1.1 = 22
- Volume Bonus: 8 (8M volume)
- Consistency Bonus: 4 (40 correct streak)
- **CAPS = 80 - 22 + 8 + 4 = 70**

### Example 3: Perfect Prediction
**Platform C**: 95% confident outcome, gets it right
- Base Score: 100% (10/10 correct)
- Conviction Penalty: 0 (no wrong predictions)
- Volume Bonus: 10 (10M+ volume)
- Consistency Bonus: 5 (50+ correct streak)
- **CAPS = 100 - 0 + 10 + 5 = 115**

## Implementation Details

### Database Schema
```sql
CREATE TABLE platform_scores (
  id UUID PRIMARY KEY,
  platform VARCHAR(50) NOT NULL,
  total_markets INTEGER,
  correct_predictions INTEGER,
  wrong_predictions INTEGER,
  total_volume DECIMAL(20,2),
  average_wrong_conviction DECIMAL(5,2),
  current_streak INTEGER,
  caps_score DECIMAL(5,2),
  last_updated TIMESTAMP
);
```

### Score Categories
- **115+**: Legendary (Perfect predictions with high conviction)
- **100-114**: Excellent (Outstanding performance)
- **85-99**: Good (Above average performance)
- **70-84**: Average (Decent performance)
- **50-69**: Poor (Below average, high conviction mistakes)
- **<50**: Terrible (Many high conviction mistakes)

### Real-time Updates
- **Every resolved market**: Recalculate platform scores
- **Daily**: Update consistency bonuses
- **Weekly**: Recalculate historical averages

## Market-Level Scoring

### Individual Market Performance
```
Market_CAPS = (Was_Correct ? 100 : 0) - Conviction_Penalty

Where Conviction_Penalty = (1 - Final_Price) * 50
```

### Examples
- **Market closes at 90% Yes, outcome is Yes**: 100 points
- **Market closes at 90% Yes, outcome is No**: 100 - (0.1 * 50) = 95 points
- **Market closes at 10% Yes, outcome is No**: 100 - (0.9 * 50) = 55 points

## API Endpoints

### Get Platform Scores
```
GET /api/platforms/scores
Response: {
  platforms: [
    {
      name: "Polymarket",
      caps_score: 87.5,
      total_markets: 1250,
      correct_predictions: 1125,
      wrong_predictions: 125,
      category: "Excellent"
    }
  ]
}
```

### Get Market Performance
```
GET /api/markets/{id}/performance
Response: {
  market_id: "uuid",
  platform: "Polymarket", 
  caps_score: 95.0,
  final_yes_price: 85,
  final_no_price: 15,
  was_correct: true,
  conviction_penalty: 0
}
```

## Visualization

### Platform Leaderboard
- Sort platforms by CAPS score
- Show performance trends over time
- Highlight recent high-conviction mistakes

### Market Performance Dashboard
- Filter by category, date range, platform
- Show distribution of scores
- Identify patterns in high-conviction mistakes
