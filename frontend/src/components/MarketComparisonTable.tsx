import React from 'react';
import { Market } from '../App';
import './MarketComparisonTable.css';
import MarketRow from './MarketRow';

interface MarketComparisonTableProps {
  markets: Market[];
}

const MarketComparisonTable: React.FC<MarketComparisonTableProps> = ({ markets }) => {
  if (markets.length === 0) {
    return (
      <div className="no-markets">
        <p>No markets available at the moment.</p>
      </div>
    );
  }

  // Get unique platforms from all markets
  const platforms = Array.from(
    new Set(markets.flatMap(market => market.platforms.map(p => p.platform)))
  ).sort();

  return (
    <div className="market-table-container">
      <table className="market-table">
        <thead>
          <tr>
            <th className="market-title-header">Market</th>
            <th className="outcome-header">Outcome</th>
            {platforms.map(platform => (
              <th key={platform} className="platform-header">
                {platform}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {markets.map(market => (
            <MarketRow 
              key={market.id} 
              market={market} 
              platforms={platforms}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MarketComparisonTable;
