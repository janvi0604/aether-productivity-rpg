import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

export const Navbar = () => {
  const location = useLocation();

  // Hide navbar on login page
  if (location.pathname === '/login') {
    return null;
  }

  const links = [
    { to: '/', title: 'World Map', icon: '🗺️' },
    { to: '/hub', title: 'Aether Hub', icon: '🏰' },
    { to: '/quests', title: 'Quest Hall', icon: '⚔️' },
    { to: '/study', title: 'Study Sanctuary', icon: '📚' },
    { to: '/planner', title: 'Daily Planner', icon: '📅' },
    { to: '/shop', title: 'Reward Shop', icon: '🛒' },
    { to: '/achievements', title: 'Achievements', icon: '🏆' }
  ];

  return (
    <nav className="aether-nav">
      <div className="nav-container">
        <ul className="nav-links">
          {links.map((item) => (
            <li className="nav-item" key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                end={item.to === '/'}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-text">{item.title}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
