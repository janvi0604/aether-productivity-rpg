import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectPlayerStats } from '../store/playerSlice';
import { selectQuestStats } from '../store/questsSlice';
import { useAuth } from '../context/AuthContext';

export const Header = () => {
  const location = useLocation();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const playerStats = useSelector(selectPlayerStats);
  const questStats = useSelector(selectQuestStats);

  const pathname = location.pathname;

  // Subtitle per route
  let subtitle = 'Gamified Realm';
  if (pathname === '/') subtitle = 'World Map Realm';
  else if (pathname === '/hub') subtitle = 'Central Citadel Command';
  else if (pathname === '/quests') subtitle = 'Active Bounty & Task Board';
  else if (pathname === '/study') subtitle = 'Arcane Focus Library';
  else if (pathname === '/planner') subtitle = 'Adventure Timeline & Smart Schedule';
  else if (pathname === '/shop') subtitle = 'Adventurer\'s Bazaar';
  else if (pathname === '/achievements') subtitle = 'Hall of Champions & Medals';
  else if (pathname === '/login') subtitle = 'Hero Gateway & Authentication';

  // If on login and not authenticated, show focused grand header
  if (pathname === '/login' && !isAuthenticated) {
    return (
      <header className="aether-hud" style={{ justifyContent: 'center', padding: '18px 24px' }}>
        <div className="hud-brand" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <span className="brand-icon" style={{ fontSize: '2rem' }}>🔮</span>
          <div>
            <h1 className="brand-title" style={{ letterSpacing: '2px' }}>AETHER</h1>
            <span className="brand-subtitle" style={{ color: 'var(--color-gold)' }}>The Hero's Portal • Entry Gate</span>
          </div>
        </div>
      </header>
    );
  }

  const level = playerStats.level || (currentUser?.level || 1);
  const xp = playerStats.xp || (currentUser?.xp || 0);
  const coins = playerStats.coins || (currentUser?.coins || 0);
  const xpPercent = Math.min(100, Math.max(0, xp));

  const heroAvatar = currentUser?.avatar || '⚔️';
  const heroName = currentUser?.heroName || currentUser?.username || 'Hero';
  const heroClass = currentUser?.heroClass || 'Adventurer';
  const isGuest = currentUser?.isGuest;

  return (
    <header className="aether-hud">
      <div className="hud-brand">
        <span className="brand-icon">🔮</span>
        <div>
          <h1 className="brand-title">AETHER</h1>
          <span className="brand-subtitle">{subtitle}</span>
        </div>
      </div>

      <div className="hud-stats">
        <div className="stat-item">
          <span className="stat-badge" id="hud-level">LEVEL {level}</span>
        </div>

        <div className="stat-item">
          <div className="xp-container">
            <div className="xp-header">
              <span>XP PROGRESS</span>
              <span id="hud-xp-text">{xp} / 100</span>
            </div>
            <div className="xp-bar-bg">
              <div className="xp-bar-fill" id="hud-xp-bar" style={{ width: `${xpPercent}%` }}></div>
            </div>
          </div>
        </div>

        <div className="stat-item">
          <span className="coin-count" id="hud-coins">🪙 {coins} COINS</span>
        </div>

        <div className="stat-item">
          <span className="today-count" id="hud-completed-count">
            TODAY {questStats.completed} / {questStats.total}
          </span>
        </div>
      </div>

      <div className="hud-actions">
        {currentUser && (
          <div className="hud-hero-chip" title="Active Hero Profile">
            <span className="hud-hero-avatar">{heroAvatar}</span>
            <div className="hud-hero-meta">
              <span className="hud-hero-name">{heroName}</span>
              <span className="hud-hero-class">{heroClass} {isGuest ? '(Guest)' : ''}</span>
            </div>
          </div>
        )}

        {pathname === '/' ? (
          <span className="page-badge">WORLD MAP</span>
        ) : pathname === '/login' ? (
          <Link to="/" className="btn-return" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}>
            <span>🏰</span> ENTER REALM
          </Link>
        ) : (
          <Link to="/" className="btn-return">
            <span>←</span> RETURN TO WORLD
          </Link>
        )}

        {isAuthenticated && (
          <button 
            type="button" 
            onClick={logout} 
            className="btn-logout-chip" 
            style={{ marginLeft: '6px' }}
            title="Sign out of hero session"
          >
            Sign Out ➔
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
