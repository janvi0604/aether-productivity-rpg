import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAllQuests, selectQuestStats } from '../store/questsSlice';
import { selectPlayerStats } from '../store/playerSlice';
import { useAuth } from '../context/AuthContext';
import { fetchDailyWisdom } from '../services/api';
import Modal from '../components/Modal';

export const Hub = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const playerStats = useSelector(selectPlayerStats);
  const questStats = useSelector(selectQuestStats);
  const allQuests = useSelector(selectAllQuests);

  // REST API State: Guild Oracle Wisdom
  const [wisdom, setWisdom] = useState(null);
  const [wisdomStatus, setWisdomStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [wisdomError, setWisdomError] = useState('');

  const isOracleModalOpen = location.pathname === '/hub/oracle';

  const loadWisdom = useCallback(async (signal) => {
    setWisdomStatus('loading');
    setWisdomError('');
    try {
      const data = await fetchDailyWisdom(signal);
      setWisdom(data);
      setWisdomStatus('success');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setWisdomError(err.message || 'Failed to summon Guild Oracle wisdom.');
      setWisdomStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadWisdom(controller.signal);
    return () => controller.abort();
  }, [loadWisdom]);

  // Memoized derived quest lists
  const topUpcoming = useMemo(() => {
    return allQuests.filter((q) => !q.completed).slice(0, 3);
  }, [allQuests]);

  const isOverdue = useCallback((dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate).getTime() < Date.now();
  }, []);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <span className="page-badge">👑 FORTRESS HEADQUARTERS</span>
        <h2 className="page-title">AETHER HUB</h2>
        <p className="page-description">
          Welcome back, {currentUser?.heroName || currentUser?.username || 'Hero'}. Review your realm&apos;s daily progress, player statistics, and upcoming quests before embarking.
        </p>
      </div>

      {/* Dashboard Two-Column Cards Grid */}
      <div className="hub-dashboard-grid">
        {/* Card 1: Today's Progress */}
        <section className="hub-card" aria-label="Today Progress">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>📊</span> Today&apos;s Progress</h3>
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
        </section>

        {/* Card 2: Player Stats */}
        <section className="hub-card" aria-label="Adventurer Stats">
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
        </section>

        {/* Card 3: Upcoming Tasks */}
        <section className="hub-card" aria-label="Upcoming Tasks">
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
              topUpcoming.map((q) => {
                const overdue = isOverdue(q.dueDate);
                const priorityClass =
                  q.priority === 'High'
                    ? 'priority-high'
                    : q.priority === 'Medium'
                    ? 'priority-medium'
                    : 'priority-normal';

                return (
                  <li key={q.id} className="hub-task-item">
                    <Link to={`/quests/${q.id}`} className="hub-task-name" style={{ flex: 1 }}>
                      <span>{q.priority === 'High' ? '⚔️' : '📜'}</span>
                      {q.name}
                      {overdue && (
                        <span style={{ color: 'var(--color-red)', fontSize: '0.72rem', marginLeft: '6px', fontWeight: 'bold' }}>
                          ⚠️ OVERDUE
                        </span>
                      )}
                    </Link>
                    <span className={`priority-chip ${priorityClass}`}>{q.priority}</span>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* Card 4: Guild Chronicle (REST API Integration with Loading, Error & Retry) */}
        <section className="hub-card" aria-label="Guild Chronicle Oracle">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>📜</span> Guild Chronicle Oracle</h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-oracle-refresh"
                onClick={() => loadWisdom()}
                disabled={wisdomStatus === 'loading'}
                title="Fetch new sage wisdom"
              >
                {wisdomStatus === 'loading' ? '⏳ Syncing...' : '🔄 New Wisdom'}
              </button>
              <Link to="/hub/oracle" className="realm-card-tag">Expand ➔</Link>
            </div>
          </div>

          {wisdomStatus === 'loading' && (
            <div className="api-state-box api-loading-state" role="status">
              <div className="arcane-spinner-sm" aria-hidden="true"></div>
              <span>Consulting the Arcane Oracle...</span>
            </div>
          )}

          {wisdomStatus === 'error' && (
            <div className="api-state-box api-error-state" role="alert">
              <p>⚠️ {wisdomError}</p>
              <button type="button" className="btn-retry-api" onClick={() => loadWisdom()}>
                🔄 Retry Connection
              </button>
            </div>
          )}

          {wisdomStatus === 'success' && wisdom && (
            <div className="oracle-quote-box">
              <p style={{ color: '#cbd5e1', fontStyle: 'italic', lineHeight: 1.6, marginBottom: '10px' }}>
                &ldquo;{wisdom.quote}&rdquo;
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 600 }}>— {wisdom.author}</span>
                <span style={{ color: 'var(--color-cyan)', fontWeight: 600 }}>Live REST API</span>
              </div>
            </div>
          )}
        </section>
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
              <p>Deep-focus revision chamber with Pomodoro timer & Arcane Library API.</p>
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

      {/* Nested Route /hub/oracle Modal */}
      <Modal
        isOpen={isOracleModalOpen}
        onClose={() => navigate('/hub')}
        title="Guild Chronicle & Hero Analytics"
        icon="🔮"
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-save-inline" onClick={() => loadWisdom()}>
              🔄 Summon Another Quote
            </button>
            <button type="button" className="btn-cancel-inline" onClick={() => navigate('/hub')}>
              Close
            </button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Active Nested Route: <code>/hub/oracle</code> • Real-time REST API Wisdom & Citadel Summary
          </p>
          {wisdom && (
            <blockquote style={{ padding: '16px', background: 'rgba(15, 23, 42, 0.75)', borderRadius: '10px', borderLeft: '3px solid var(--color-cyan)', fontStyle: 'italic', color: '#f8fafc' }}>
              &ldquo;{wisdom.quote}&rdquo;
              <footer style={{ marginTop: '8px', color: 'var(--color-gold)', fontStyle: 'normal', fontWeight: 600 }}>
                — {wisdom.author}
              </footer>
            </blockquote>
          )}
          <div className="player-stats-content">
            <div className="player-stat-row">
              <span className="stat-label">Completion Rate</span>
              <span className="stat-value" style={{ color: 'var(--color-green)' }}>{questStats.percent}%</span>
            </div>
            <div className="player-stat-row">
              <span className="stat-label">Overdue Bounties</span>
              <span className="stat-value" style={{ color: questStats.overdue > 0 ? 'var(--color-red)' : 'var(--color-cyan)' }}>
                {questStats.overdue}
              </span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Hub;
