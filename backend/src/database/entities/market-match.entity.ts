import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Market } from './market.entity';

export enum MatchType {
  EXACT = 'exact',
  FUZZY = 'fuzzy',
  SEMANTIC = 'semantic',
  MANUAL = 'manual'
}

@Entity('market_matches')
@Index(['market_id_1', 'market_id_2'], { unique: true })
@Index(['confidence_score'])
@Index(['is_arbitrage_opportunity'])
export class MarketMatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'market_id_1', type: 'uuid' })
  marketId1: string;

  @Column({ name: 'market_id_2', type: 'uuid' })
  marketId2: string;

  @Column({ name: 'confidence_score', type: 'decimal', precision: 3, scale: 2 })
  confidenceScore: number;

  @Column({ 
    name: 'match_type', 
    type: 'enum', 
    enum: MatchType 
  })
  matchType: MatchType;

  @Column({ name: 'is_arbitrage_opportunity', type: 'boolean', default: false })
  isArbitrageOpportunity: boolean;

  @Column({ name: 'price_difference', type: 'decimal', precision: 5, scale: 2, nullable: true })
  priceDifference: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Market, market => market.matchesAsMarket1)
  @JoinColumn({ name: 'market_id_1' })
  market1: Market;

  @ManyToOne(() => Market, market => market.matchesAsMarket2)
  @JoinColumn({ name: 'market_id_2' })
  market2: Market;

  // Helper methods
  isHighConfidence(): boolean {
    return this.confidenceScore >= 0.8;
  }

  isMediumConfidence(): boolean {
    return this.confidenceScore >= 0.6 && this.confidenceScore < 0.8;
  }

  isLowConfidence(): boolean {
    return this.confidenceScore < 0.6;
  }

  getArbitragePercentage(): number | null {
    if (!this.isArbitrageOpportunity || !this.priceDifference) {
      return null;
    }
    return this.priceDifference;
  }

  // Logging helper
  toLogString(): string {
    return `Match[${this.marketId1}↔${this.marketId2}] ${this.matchType} (${(this.confidenceScore * 100).toFixed(1)}%)${this.isArbitrageOpportunity ? ' ARBITRAGE' : ''}`;
  }
}
