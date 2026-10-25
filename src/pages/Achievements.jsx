import React from 'react';
import { useSelector } from 'react-redux';
import { selectPlayerStats } from '../store/playerSlice';
import { selectQuestStats } from '../store/questsSlice';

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

  const unlockedCount = ACHIEVEMENTS.filter(a => a.req(questStats, playerStats)).length;

  return (
    <div>
      <div className="page-header">
        <span className="page-badge">🏆 HALL OF CHAMPIONS</span>
        <h2 className="page-title">ACHIEVEMENTS & TROPHIES</h2>
        <p className="page-description">Celebrate milestone productivity records, unlock badges, and level up your standing in the realm.</p>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <span className="stat-badge" style={{ fontSize: '1rem', padding: '8px 20px' }}>
          Unlocked: {unlockedCount} / {ACHIEVEMENTS.length} Trophies
        </span>
      </div>

      <div className="realm-grid">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = ach.req(questStats, playerStats);

          return (
            <div
              key={ach.id}
              className={`realm-card ${isUnlocked ? 'realm-achievements' : ''}`}
              style={{
                opacity: isUnlocked ? 1 : 0.5,
                borderColor: isUnlocked ? 'var(--color-gold)' : 'var(--border-subtle)',
                boxShadow: isUnlocked ? '0 0 20px rgba(251, 191, 36, 0.2)' : 'none'
              }}
            >
              <div className="realm-card-icon">{ach.icon}</div>
              <div className="realm-card-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3>{ach.title}</h3>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isUnlocked ? 'var(--color-green)' : 'var(--text-muted)' }}>
                    {isUnlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}
                  </span>
                </div>
                <p>{ach.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Achievements;
