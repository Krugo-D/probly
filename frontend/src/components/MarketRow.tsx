import React from 'react';
import { Market, PlatformMarket } from '../App';
import './MarketRow.css';
import PlatformOdds from './PlatformOdds';

interface MarketRowProps {
  market: Market;
  platforms: string[];
}

const MarketRow: React.FC<MarketRowProps> = ({ market, platforms }) => {
  const getPlatformMarket = (platformName: string): PlatformMarket | undefined => {
    return market.platforms.find(p => p.platform === platformName);
  };

  const formatVolume = (volume: number): string => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  return (
    <>
      {/* Yes outcome row */}
      <tr className="outcome-row yes-row">
        <td className="market-info-cell" rowSpan={2}>
          <div className="market-info">
            <h3>{market.title}</h3>
            <p className="market-description">{market.description}</p>
            <p className="total-volume">Total Volume: {formatVolume(market.totalVolume)}</p>
          </div>
        </td>
        <td className="outcome-name">
          <span className="outcome-emoji">✅</span>
          <span className="outcome-text">Yes</span>
        </td>
        {platforms.map(platform => {
          const platformMarket = getPlatformMarket(platform);
          const isBest = platformMarket ? market.bestYesOdds.id === platformMarket.id : false;
          
          return (
            <td key={`${platform}-yes`} className="odds-cell">
              {platformMarket ? (
                <PlatformOdds
                  platformMarket={platformMarket}
                  outcome="yes"
                  isBest={isBest}
                />
              ) : (
                <span className="no-data">-</span>
              )}
            </td>
          );
        })}
      </tr>
      
      {/* No outcome row */}
      <tr className="outcome-row no-row">
        <td className="outcome-name">
          <span className="outcome-emoji">❌</span>
          <span className="outcome-text">No</span>
        </td>
        {platforms.map(platform => {
          const platformMarket = getPlatformMarket(platform);
          const isBest = platformMarket ? market.bestNoOdds.id === platformMarket.id : false;
          
          return (
            <td key={`${platform}-no`} className="odds-cell">
              {platformMarket ? (
                <PlatformOdds
                  platformMarket={platformMarket}
                  outcome="no"
                  isBest={isBest}
                />
              ) : (
                <span className="no-data">-</span>
              )}
            </td>
          );
        })}
      </tr>
    </>
  );
};

export default MarketRow;
