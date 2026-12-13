import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectPlayerStats } from '../store/playerSlice';
import { selectQuestStats } from '../store/questsSlice';
import Tabs from '../components/Tabs';

const ACHIEVEMENTS = [
  { id: 'ach-1', title: 'First Blood', desc: 'Complete your first bounty quest.', icon: '⚔️', req: (q) => q.completed >= 1 },
  { id: 'ach-2', title: 'Quest Master', desc: 'Complete 5 or more quests in the realm.', icon: '🏆', req: (q) => q.completed >= 5 },
  { id: 'ach-3', title: 'Gold Hoarder', desc: 'Accumulate 100 or more gold coins.', icon: '🪙', req: (q, p) => p.coins >= 100 },
  { id: 'ach-4', title: 'Disciplined Scholar', desc: 'Reach Level 2 in your adventurer journey.', icon: '⭐', req: (q, p) => p.level >= 2 },
  { id: 'ach-5', title: 'Flawless Victor', desc: 'Clear all active quests with zero overdue items.', icon: '🛡️', req: (q) => q.total > 0 && q.pending === 0 && q.overdue === 0 },
  { id: 'ach-6', title: 'Grand Chronicler', desc: 'Maintain an active daily streak of 5+ days.', icon: '🔥', req: (q, p) => (p.streak || 0) >= 5 }
];

export const Achievements = () => {
  const playerStats = useSelector(selectPlayerStats);
  const questStats = useSelector(selectQuestStats);
  const [filterTab, setFilterTab] = useState('all');

  const evaluated = useMemo(() => {
    return ACHIEVEMENTS.map((ach) => ({
      ...ach,
      isUnlocked: ach.req(questStats, playerStats)
    }));
  }, [questStats, playerStats]);

  const unlockedCount = useMemo(
    () => evaluated.filter((a) => a.isUnlocked).length,
    [evaluated]
  );

  const visibleAchievements = useMemo(() => {
    if (filterTab === 'unlocked') return evaluated.filter((a) => a.isUnlocked);
    if (filterTab === 'locked') return evaluated.filter((a) => !a.isUnlocked);
    return evaluated;
  }, [evaluated, filterTab]);

  const tabs = useMemo(
    () => [
      { id: 'all', label: 'All Trophies', icon: '🏆', badge: evaluated.length },
      { id: 'unlocked', label: 'Unlocked', icon: '✓', badge: unlockedCount },
      { id: 'locked', label: 'Locked', icon: '🔒', badge: evaluated.length - unlockedCount }
    ],
    [evaluated.length, unlockedCount]
  );

  return (
    <div>
      <div className="page-header">
        <span className="page-badge">🏆 HALL OF CHAMPIONS</span>
        <h2 className="page-title">ACHIEVEMENTS &amp; TROPHIES</h2>
        <p className="page-description">
          Celebrate milestone productivity records, unlock badges, and level up your standing in the realm.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <Tabs tabs={tabs} activeTab={filterTab} onChange={setFilterTab} />
        <span className="stat-badge" style={{ fontSize: '0.95rem', padding: '8px 18px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid var(--border-gold)', borderRadius: 'var(--radius-md)' }}>
          Unlocked: {unlockedCount} / {ACHIEVEMENTS.length} Trophies
        </span>
      </div>

      <div className="realm-grid">
        {visibleAchievements.map((ach) => (
          <div
            key={ach.id}
            className={`realm-card ${ach.isUnlocked ? 'realm-achievements' : ''}`}
            style={{
              opacity: ach.isUnlocked ? 1 : 0.5,
              borderColor: ach.isUnlocked ? 'var(--color-gold)' : 'var(--border-subtle)',
              boxShadow: ach.isUnlocked ? '0 0 20px rgba(251, 191, 36, 0.2)' : 'none'
            }}
          >
            <div className="realm-card-icon">{ach.icon}</div>
            <div className="realm-card-content">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{ach.title}</h3>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ach.isUnlocked ? 'var(--color-green)' : 'var(--text-muted)' }}>
                  {ach.isUnlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}
                </span>
              </div>
              <p>{ach.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Achievements;
