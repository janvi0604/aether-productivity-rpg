import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAllQuests, selectQuestStats } from '../store/questsSlice';
import { selectPlayerStats } from '../store/playerSlice';
import { useAuth } from '../context/AuthContext';

export const Hub = () => {
  const { currentUser } = useAuth();
  const playerStats = useSelector(selectPlayerStats);
  const questStats = useSelector(selectQuestStats);
  const allQuests = useSelector(selectAllQuests);

  const activeQuests = allQuests.filter(q => !q.completed);
  const topUpcoming = activeQuests.slice(0, 3);

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate).getTime() < Date.now();
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <span className="page-badge">👑 FORTRESS HEADQUARTERS</span>
        <h2 className="page-title">AETHER HUB</h2>
        <p className="page-description">Welcome back, Hero. Review your realm's daily progress, player statistics, and upcoming quests before embarking.</p>
      </div>

      {/* Dashboard Two-Column Cards Grid */}
      <div className="hub-dashboard-grid">
        {/* Card 1: Today's Progress */}
        <div className="hub-card">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>📊</span> Today's Progress</h3>
            <span className="priority-chip priority-normal">{questStats.percent}% Achieved</span>
          </div>

          <div className="progress-showcase">
            <div className="progress-big-number">{questStats.percent}%</div>
            <div className="progress-info">
              <h4>{questStats.completed} / {questStats.total} Quests Complete</h4>
              <p>
                {questStats.pending === 0 && questStats.total > 0
                  ? 'All daily quests cleared! You have triumphed over procrastination today!'
                  : `${questStats.pending} quest${questStats.pending === 1 ? '' : 's'} remaining to complete your daily adventuring mandate!`}
              </p>
              <div className="xp-bar-bg" style={{ height: '10px', marginTop: '12px' }}>
                <div className="xp-bar-fill" style={{ width: `${questStats.percent}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Player Stats */}
        <div className="hub-card">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>🛡️</span> Adventurer Stats</h3>
            <span className="stat-badge">Rank: Master {currentUser?.heroClass || 'Adventurer'}</span>
          </div>

          <div className="player-stats-content">
            <div className="player-stat-row">
              <span className="stat-label"><span>⭐</span> Current Level</span>
              <span className="stat-value" style={{ color: 'var(--color-gold)' }}>LEVEL {playerStats.level}</span>
            </div>

            <div className="player-stat-row">
              <span className="stat-label"><span>⚡</span> Experience Points</span>
              <span className="stat-value" style={{ color: 'var(--color-cyan)' }}>{playerStats.xp} / 100 XP</span>
            </div>

            <div className="player-stat-row">
              <span className="stat-label"><span>🪙</span> Gold Coins Pouch</span>
              <span className="stat-value" style={{ color: 'var(--color-gold)' }}>{playerStats.coins} COINS</span>
            </div>

            <div className="player-stat-row">
              <span className="stat-label"><span>🔥</span> Streak Record</span>
              <span className="stat-value" style={{ color: 'var(--color-orange)' }}>{playerStats.streak || 5} Days Streak</span>
            </div>
          </div>
        </div>

        {/* Card 3: Upcoming Tasks */}
        <div className="hub-card">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>⚔️</span> Upcoming Tasks</h3>
            <Link to="/quests" className="realm-card-tag">Go to Quests ➔</Link>
          </div>

          <ul className="hub-task-list">
            {topUpcoming.length === 0 ? (
              <li className="hub-task-item" style={{ justifyContent: 'center', color: 'var(--text-secondary)', padding: '18px' }}>
                ✨ All bounties cleared! Accept new quests in the Quest Hall.
              </li>
            ) : (
              topUpcoming.map(q => {
                const overdue = isOverdue(q.dueDate);
                const priorityClass = q.priority === 'High' ? 'priority-high' : (q.priority === 'Medium' ? 'priority-medium' : 'priority-normal');

                return (
                  <li key={q.id} className="hub-task-item">
                    <span className="hub-task-name">
                      <span>{q.priority === 'High' ? '⚔️' : '📜'}</span>
                      {q.name}
                      {overdue && (
                        <span style={{ color: 'var(--color-red)', fontSize: '0.72rem', marginLeft: '6px', fontWeight: 'bold' }}>
                          ⚠️ OVERDUE
                        </span>
                      )}
                    </span>
                    <span className={`priority-chip ${priorityClass}`}>{q.priority}</span>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* Card 4: Daily Wisdom */}
        <div className="hub-card">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>📜</span> Guild Chronicle</h3>
            <span className="priority-chip priority-normal">Advice</span>
          </div>

          <p style={{ color: '#cbd5e1', fontStyle: 'italic', lineHeight: 1.6, marginBottom: '14px' }}>
            "Every master was once a beginner. Complete small daily quests to slay the grand dragon of procrastination."
          </p>
          <div style={{ fontSize: '0.82rem', color: 'var(--color-cyan)', fontWeight: 600 }}>
            Tip: Visit the Study Sanctuary to use the Pomodoro Focus Timer for uninterrupted concentration!
          </div>
        </div>
      </div>

      {/* Quick Access Grid */}
      <section className="realm-quick-access">
        <div className="section-heading">
          <h3 className="section-title">QUICK ACCESS PORTALS</h3>
          <p className="section-subtitle">Instant transport to the specialized productivity districts of Aether.</p>
        </div>

        <div className="realm-grid">
          <Link to="/quests" className="realm-card realm-quests">
            <div className="realm-card-icon">⚔️</div>
            <div className="realm-card-content">
              <h3>Quest Hall</h3>
              <p>Accept bounties, set priorities & deadlines, and level up.</p>
              <span className="realm-card-tag">Open Board ➔</span>
            </div>
          </Link>

          <Link to="/study" className="realm-card realm-study">
            <div className="realm-card-icon">📚</div>
            <div className="realm-card-content">
              <h3>Study Sanctuary</h3>
              <p>Deep-focus revision chamber with Pomodoro timer intervals.</p>
              <span className="realm-card-tag">Enter Sanctuary ➔</span>
            </div>
          </Link>

          <Link to="/planner" className="realm-card realm-planner">
            <div className="realm-card-icon">📅</div>
            <div className="realm-card-content">
              <h3>Daily Planner</h3>
              <p>Optimize your schedule using the rule-based Smart Planner.</p>
              <span className="realm-card-tag">View Timeline ➔</span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Hub;
