import React from 'react';
import { PlatformMarket } from '../App';
import './PlatformOdds.css';

interface PlatformOddsProps {
  platformMarket: PlatformMarket;
  outcome: 'yes' | 'no';
  isBest: boolean;
}

const PlatformOdds: React.FC<PlatformOddsProps> = ({ platformMarket, outcome, isBest }) => {
  const price = outcome === 'yes' ? platformMarket.yesPrice : platformMarket.noPrice;

  const formatVolume = (volume: number): string => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  const isResolved = platformMarket.isResolved;
  const isWinningOutcome = isResolved && platformMarket.resolvedOutcome === outcome;

  return (
    <div className={`platform-odds ${outcome} ${isBest ? 'best-odds' : ''} ${isResolved ? 'resolved' : ''} ${isWinningOutcome ? 'winning-outcome' : ''}`}>
      {isBest && !isResolved && (
        <div className={`winner-badge ${outcome === 'yes' ? 'yes-winner' : 'no-winner'}`}>
          Best {outcome === 'yes' ? 'Yes' : 'No'}
        </div>
      )}
      {isResolved && (
        <div className="resolved-indicator">
          {isWinningOutcome ? '✓' : '✗'}
        </div>
      )}
      <div className={`odds-price ${outcome === 'yes' ? 'yes-price' : 'no-price'}`}>
        {price}¢
        {isResolved && <span className="resolved-label">RESOLVED</span>}
      </div>
      <div className="odds-volume">
        Vol: {formatVolume(platformMarket.volume)}
      </div>
      <a
        href={platformMarket.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`platform-link ${isResolved ? 'resolved-link' : ''}`}
      >
        {isResolved ? 'View Result' : 'Bet Now'}
      </a>
    </div>
  );
};

export default PlatformOdds;
