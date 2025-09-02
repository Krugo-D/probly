import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('platform_performance')
@Index(['platform', 'period_start', 'period_end'], { unique: true })
@Index(['platform'])
@Index(['caps_score'])
export class PlatformPerformance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  platform: string;

  @Column({ name: 'period_start', type: 'date' })
  periodStart: Date;

  @Column({ name: 'period_end', type: 'date' })
  periodEnd: Date;

  @Column({ name: 'total_markets', type: 'integer', default: 0 })
  totalMarkets: number;

  @Column({ name: 'resolved_markets', type: 'integer', default: 0 })
  resolvedMarkets: number;

  @Column({ name: 'correct_predictions', type: 'integer', default: 0 })
  correctPredictions: number;

  @Column({ name: 'incorrect_predictions', type: 'integer', default: 0 })
  incorrectPredictions: number;

  @Column({ name: 'total_volume', type: 'decimal', precision: 20, scale: 8, default: 0 })
  totalVolume: number;

  @Column({ name: 'average_conviction', type: 'decimal', precision: 5, scale: 2, default: 0 })
  averageConviction: number;

  @Column({ name: 'caps_score', type: 'decimal', precision: 5, scale: 2, default: 0 })
  capsScore: number;

  @Column({ name: 'consistency_bonus', type: 'decimal', precision: 5, scale: 2, default: 0 })
  consistencyBonus: number;

  @Column({ name: 'volume_bonus', type: 'decimal', precision: 5, scale: 2, default: 0 })
  volumeBonus: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Helper methods
  getAccuracyRate(): number {
    if (this.resolvedMarkets === 0) return 0;
    return (this.correctPredictions / this.resolvedMarkets) * 100;
  }

  getResolutionRate(): number {
    if (this.totalMarkets === 0) return 0;
    return (this.resolvedMarkets / this.totalMarkets) * 100;
  }

  getPredictionRate(): number {
    if (this.resolvedMarkets === 0) return 0;
    return (this.correctPredictions / this.resolvedMarkets) * 100;
  }

  // Logging helper
  toLogString(): string {
    return `Platform[${this.platform}] ${this.periodStart.toISOString()}-${this.periodEnd.toISOString()} - CAPS:${this.capsScore} Accuracy:${this.getAccuracyRate().toFixed(2)}%`;
  }
}
