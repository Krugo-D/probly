import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Market } from './market.entity';

@Entity('market_categories')
@Index(['name'], { unique: true })
export class MarketCategory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => MarketCategory, category => category.children)
  @JoinColumn({ name: 'parent_id' })
  parent: MarketCategory;

  @OneToMany(() => MarketCategory, category => category.parent)
  children: MarketCategory[];

  @OneToMany(() => Market, market => market.categoryEntity)
  markets: Market[];

  // Helper methods
  isRoot(): boolean {
    return !this.parentId;
  }

  isChild(): boolean {
    return !!this.parentId;
  }

  getFullPath(): string {
    if (this.isRoot()) {
      return this.name;
    }
    return `${this.parent?.getFullPath() || ''} > ${this.name}`;
  }

  // Logging helper
  toLogString(): string {
    return `Category[${this.name}] ${this.isRoot() ? 'ROOT' : `Parent:${this.parent?.name}`}`;
  }
}
