import React from 'react';

export const Footer = () => {
  return (
    <footer className="aether-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <span className="footer-icon">🔮</span>
          <h3>AETHER REALM</h3>
        </div>
        <p className="footer-creed">
          "Turn daily chores into heroic quests. Level up your productivity in the realm of focus."
        </p>
        <div className="footer-stats-tag">
          <span>⚔️ FEE-II React 18 Architecture</span> • <span>Redux Toolkit Powered</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
