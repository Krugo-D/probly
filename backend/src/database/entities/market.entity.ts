import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { MarketOutcome } from './market-outcome.entity';
import { MarketPerformance } from './market-performance.entity';
import { MarketMatch } from './market-match.entity';
import { MarketCategory } from './market-category.entity';

export enum MarketStatus {
  ACTIVE = 'active',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  CANCELLED = 'cancelled'
}

export enum OutcomeType {
  BINARY = 'binary',
  MULTI = 'multi',
  SERIES = 'series'
}

@Entity('markets')
@Index(['platform', 'external_id'], { unique: true })
@Index(['status'])
@Index(['category'])
@Index(['created_at'])
@Index(['resolved_at'])
export class Market {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'external_id', type: 'varchar', length: 255 })
  externalId: string;

  @Column({ type: 'varchar', length: 50 })
  platform: string;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  subcategory: string;

  @Column({ 
    type: 'enum', 
    enum: MarketStatus, 
    default: MarketStatus.ACTIVE 
  })
  status: MarketStatus;

  @Column({ 
    type: 'enum', 
    enum: OutcomeType, 
    default: OutcomeType.BINARY 
  })
  outcomeType: OutcomeType;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'resolved_at', type: 'timestamp with time zone', nullable: true })
  resolvedAt: Date;

  @Column({ name: 'close_time', type: 'timestamp with time zone', nullable: true })
  closeTime: Date;

  @Column({ type: 'text', nullable: true })
  url: string;

  @Column({ name: 'search_vector', type: 'tsvector', nullable: true })
  searchVector: string;

  // Relations
  @OneToMany(() => MarketOutcome, outcome => outcome.market, { cascade: true })
  outcomes: MarketOutcome[];

  @OneToMany(() => MarketPerformance, performance => performance.market, { cascade: true })
  performances: MarketPerformance[];

  @OneToMany(() => MarketMatch, match => match.market1)
  matchesAsMarket1: MarketMatch[];

  @OneToMany(() => MarketMatch, match => match.market2)
  matchesAsMarket2: MarketMatch[];

  @ManyToOne(() => MarketCategory, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  categoryEntity: MarketCategory;

  // Helper methods
  isActive(): boolean {
    return this.status === MarketStatus.ACTIVE;
  }

  isResolved(): boolean {
    return this.status === MarketStatus.RESOLVED;
  }

  isBinary(): boolean {
    return this.outcomeType === OutcomeType.BINARY;
  }

  getWinningOutcome(): MarketOutcome | undefined {
    return this.outcomes?.find(outcome => outcome.isWinningOutcome);
  }

  getYesOutcome(): MarketOutcome | undefined {
    return this.outcomes?.find(outcome => outcome.outcomeName === 'Yes');
  }

  getNoOutcome(): MarketOutcome | undefined {
    return this.outcomes?.find(outcome => outcome.outcomeName === 'No');
  }

  // Logging helper
  toLogString(): string {
    return `Market[${this.platform}:${this.externalId}] "${this.title}" (${this.status})`;
  }
}
