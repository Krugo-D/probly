import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Market } from './market.entity';

@Entity('market_performance')
@Index(['market_id', 'timestamp'], { unique: true })
@Index(['market_id'])
@Index(['timestamp'])
export class MarketPerformance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'market_id', type: 'uuid' })
  marketId: string;

  @Column({ type: 'timestamp with time zone' })
  timestamp: Date;

  @Column({ name: 'yes_price', type: 'decimal', precision: 5, scale: 2, nullable: true })
  yesPrice: number;

  @Column({ name: 'no_price', type: 'decimal', precision: 5, scale: 2, nullable: true })
  noPrice: number;

  @Column({ name: 'volume_24h', type: 'decimal', precision: 20, scale: 8, nullable: true })
  volume24h: number;

  @Column({ name: 'volume_total', type: 'decimal', precision: 20, scale: 8, nullable: true })
  volumeTotal: number;

  @Column({ type: 'decimal', precision: 20, scale: 8, nullable: true })
  liquidity: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Market, market => market.performances, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'market_id' })
  market: Market;

  // Helper methods
  getPriceDifference(): number | null {
    if (this.yesPrice !== null && this.noPrice !== null) {
      return Math.abs(this.yesPrice - this.noPrice);
    }
    return null;
  }

  getTotalVolume(): number {
    return this.volumeTotal || this.volume24h || 0;
  }

  // Logging helper
  toLogString(): string {
    return `Performance[${this.marketId}] ${this.timestamp.toISOString()} - Yes:${this.yesPrice}% No:${this.noPrice}% Vol:${this.getTotalVolume()}`;
  }
}
