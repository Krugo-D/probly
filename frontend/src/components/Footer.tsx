import React from 'react';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-title">PredictionHub</h3>
            <p className="footer-description">
              Compare prediction market odds across multiple platforms
            </p>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-subtitle">Platforms</h4>
            <ul className="footer-links">
              <li><a href="https://kalshi.com" target="_blank" rel="noopener noreferrer">Kalshi</a></li>
              <li><a href="https://polymarket.com" target="_blank" rel="noopener noreferrer">Polymarket</a></li>
              <li><a href="https://manifold.markets" target="_blank" rel="noopener noreferrer">Manifold</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-subtitle">Resources</h4>
            <ul className="footer-links">
              <li><span className="coming-soon-link">API Docs ™</span></li>
              <li><span className="coming-soon-link">Help Center ™</span></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p className="copyright">
            © 2025 PredictionHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
