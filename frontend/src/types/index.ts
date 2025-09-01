export interface Market {
  id: string;
  title: string;
  description: string;
  platforms: PlatformMarket[];
  bestYesOdds: PlatformMarket;
  bestNoOdds: PlatformMarket;
  totalVolume: number;
}

export interface PlatformMarket {
  id: string;
  title: string;
  yesPrice: number; // in cents
  noPrice: number; // in cents
  volume: number;
  platform: string;
  url: string;
  lastUpdated: Date;
  isResolved?: boolean; // true if market is resolved
  resolvedOutcome?: 'yes' | 'no'; // which outcome won
}
