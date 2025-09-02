import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Market } from './market.entity';

@Entity('market_outcomes')
@Index(['market_id', 'outcome_name'], { unique: true })
export class MarketOutcome {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'market_id', type: 'uuid' })
  marketId: string;

  @Column({ name: 'outcome_name', type: 'varchar', length: 100 })
  outcomeName: string;

  @Column({ name: 'outcome_order', type: 'integer', default: 0 })
  outcomeOrder: number;

  @Column({ name: 'is_winning_outcome', type: 'boolean', default: false })
  isWinningOutcome: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Market, market => market.outcomes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'market_id' })
  market: Market;

  // Helper methods
  isYes(): boolean {
    return this.outcomeName === 'Yes';
  }

  isNo(): boolean {
    return this.outcomeName === 'No';
  }

  // Logging helper
  toLogString(): string {
    return `Outcome[${this.outcomeName}] (${this.isWinningOutcome ? 'WINNING' : 'NOT_WINNING'})`;
  }
}
