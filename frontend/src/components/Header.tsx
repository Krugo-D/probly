import React from 'react';
import './Header.css';

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo-section">
          <div className="logo-placeholder">
            <span className="logo-text">PH</span>
          </div>
          <h1 className="app-title">PredictionHub</h1>
        </div>
        
        <nav className="navigation">
          <ul className="nav-menu">
            <li className="nav-item">
              <a href="/" className="nav-link active">
                Markets
              </a>
            </li>
            <li className="nav-item">
              <span className="nav-link disabled">
                Arbitrage
                <span className="coming-soon">™</span>
              </span>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
