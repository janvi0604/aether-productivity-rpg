import React from 'react';
import { Link } from 'react-router-dom';

export const WorldMap = () => {
  return (
    <div>
      <div className="world-hero">
        <h2 className="world-title">THE REALM OF AETHER</h2>
        <p className="world-subtitle">
          Explore the floating island and select a building to manage your quests, study sessions, and daily schedule.
        </p>
      </div>

      {/* Interactive Map Stage */}
      <div className="map-stage-container">
        <div className="map-image-wrapper">
          <img src="/images/map.png" alt="AETHER Fantasy World Map" className="world-map-img" />

          {/* Hotspot 1: Central Castle -> AETHER HUB */}
          <Link to="/hub" className="map-hotspot hotspot-castle" style={{ left: '50%', top: '43%' }}>
            <div className="hotspot-beacon">🏰</div>
            <span className="hotspot-label">AETHER HUB</span>
            <div className="hotspot-tooltip">
              <h4 className="tooltip-title">🏰 AETHER HUB</h4>
              <p className="tooltip-desc">Central fortress and master productivity command dashboard.</p>
              <span className="tooltip-action">Enter Castle ➔</span>
            </div>
          </Link>

          {/* Hotspot 2: Red / Orange Building -> QUEST HALL */}
          <Link to="/quests" className="map-hotspot hotspot-quests" style={{ left: '65%', top: '16%' }}>
            <div className="hotspot-beacon">⚔️</div>
            <span className="hotspot-label">QUEST HALL</span>
            <div className="hotspot-tooltip">
              <h4 className="tooltip-title">⚔️ QUEST HALL</h4>
              <p className="tooltip-desc">Manage your active to-do list, slay deadlines, and earn XP.</p>
              <span className="tooltip-action">Enter Guild ➔</span>
            </div>
          </Link>

          {/* Hotspot 3: Blue Building -> STUDY SANCTUARY */}
          <Link to="/study" className="map-hotspot hotspot-study" style={{ left: '19%', top: '56%' }}>
            <div className="hotspot-beacon">📚</div>
            <span className="hotspot-label">STUDY SANCTUARY</span>
            <div className="hotspot-tooltip">
              <h4 className="tooltip-title">📚 STUDY SANCTUARY</h4>
              <p className="tooltip-desc">Shielded library for focused subject revision and study timers.</p>
              <span className="tooltip-action">Enter Library ➔</span>
            </div>
          </Link>

          {/* Hotspot 4: Green Building -> DAILY PLANNER */}
          <Link to="/planner" className="map-hotspot hotspot-planner" style={{ left: '40%', top: '15%' }}>
            <div className="hotspot-beacon">📅</div>
            <span className="hotspot-label">DAILY PLANNER</span>
            <div className="hotspot-tooltip">
              <h4 className="tooltip-title">📅 DAILY PLANNER</h4>
              <p className="tooltip-desc">Plan your daily timeline with rule-based smart scheduling.</p>
              <span className="tooltip-action">Open Timeline ➔</span>
            </div>
          </Link>

          {/* Hotspot 5: Purple Building -> REWARD SHOP */}
          <Link to="/shop" className="map-hotspot hotspot-shop" style={{ left: '80%', top: '57%' }}>
            <div className="hotspot-beacon">🛒</div>
            <span className="hotspot-label">REWARD SHOP</span>
            <div className="hotspot-tooltip">
              <h4 className="tooltip-title">🛒 REWARD SHOP</h4>
              <p className="tooltip-desc">Spend earned coins on real-life breaks, gaming, and treats.</p>
              <span className="tooltip-action">Visit Merchant ➔</span>
            </div>
          </Link>

          {/* Hotspot 6: Radiant Gold Building -> HALL OF ACHIEVEMENTS */}
          <Link to="/achievements" className="map-hotspot hotspot-achievements" style={{ left: '78%', top: '30%' }}>
            <div className="hotspot-beacon">🏆</div>
            <span className="hotspot-label">HALL OF ACHIEVEMENTS</span>
            <div className="hotspot-tooltip">
              <h4 className="tooltip-title">🏆 ACHIEVEMENTS</h4>
              <p className="tooltip-desc">View earned badges, productivity streaks, and master trophies.</p>
              <span className="tooltip-action">View Trophies ➔</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Realm Locations Quick Access Grid */}
      <section className="realm-quick-access">
        <div className="section-heading">
          <h3 className="section-title">REALM LOCATIONS</h3>
          <p className="section-subtitle">Click any building above on the map or select a destination below to begin your adventure.</p>
        </div>

        <div className="realm-grid">
          {/* Card 1: Hub */}
          <Link to="/hub" className="realm-card realm-castle">
            <div className="realm-card-icon">🏰</div>
            <div className="realm-card-content">
              <h3>Aether Hub</h3>
              <p>Central overview of your progress, active statistics, and rapid access portals.</p>
              <span className="realm-card-tag">Enter Fortress ➔</span>
            </div>
          </Link>

          {/* Card 2: Quests */}
          <Link to="/quests" className="realm-card realm-quests">
            <div className="realm-card-icon">⚔️</div>
            <div className="realm-card-content">
              <h3>Quest Hall</h3>
              <p>Gamified to-do list where tasks grant gold coins and character experience.</p>
              <span className="realm-card-tag">View Quests ➔</span>
            </div>
          </Link>

          {/* Card 3: Study */}
          <Link to="/study" className="realm-card realm-study">
            <div className="realm-card-icon">📚</div>
            <div className="realm-card-content">
              <h3>Study Sanctuary</h3>
              <p>Dedicated focus chamber with subject trackers and built-in Pomodoro focus timer.</p>
              <span className="realm-card-tag">Begin Studying ➔</span>
            </div>
          </Link>

          {/* Card 4: Planner */}
          <Link to="/planner" className="realm-card realm-planner">
            <div className="realm-card-icon">📅</div>
            <div className="realm-card-content">
              <h3>Daily Planner</h3>
              <p>Chronological adventure timeline with rule-based smart planner scheduling.</p>
              <span className="realm-card-tag">View Schedule ➔</span>
            </div>
          </Link>

          {/* Card 5: Shop */}
          <Link to="/shop" className="realm-card realm-shop">
            <div className="realm-card-icon">🛒</div>
            <div className="realm-card-content">
              <h3>Reward Shop</h3>
              <p>Bazaar to spend your hard-earned gold coins on well-deserved real-world rewards.</p>
              <span className="realm-card-tag">Browse Shop ➔</span>
            </div>
          </Link>

          {/* Card 6: Achievements */}
          <Link to="/achievements" className="realm-card realm-achievements">
            <div className="realm-card-icon">🏆</div>
            <div className="realm-card-content">
              <h3>Hall of Achievements</h3>
              <p>Celebrate milestone productivity records, unlock badges, and level up.</p>
              <span className="realm-card-tag">View Trophies ➔</span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default WorldMap;
