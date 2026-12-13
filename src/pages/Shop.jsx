import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectPlayerStats, deductCoins } from '../store/playerSlice';
import { triggerToast } from '../components/Toast';
import Modal from '../components/Modal';
import Tabs from '../components/Tabs';

const SHOP_ITEMS = [
  { id: 'item-1', name: 'Fresh Espresso Break', cost: 30, icon: '☕', category: 'Breaks', desc: '15-minute uninterrupted tea or coffee break.' },
  { id: 'item-2', name: 'YouTube Exploration Pass', cost: 50, icon: '📺', category: 'Leisure', desc: '25 minutes guilt-free video or documentary viewing.' },
  { id: 'item-3', name: 'Gaming Arena Match', cost: 80, icon: '🎮', category: 'Leisure', desc: '40 minutes of your favorite gaming hobby.' },
  { id: 'item-4', name: 'Guild Feast / Favorite Snack', cost: 100, icon: '🍕', category: 'Breaks', desc: 'Treat yourself to your favorite dessert or meal.' },
  { id: 'item-5', name: 'Arcane Book Episode', cost: 40, icon: '📖', category: 'Wellness', desc: 'Read a chapter of your favorite fiction book.' },
  { id: 'item-6', name: 'Outdoor Walk & Sunlight', cost: 20, icon: '🌿', category: 'Wellness', desc: '15 minutes fresh air walk to clear your mind.' }
];

const SHOP_TABS = [
  { id: 'All', label: 'All Rewards', icon: '🛒' },
  { id: 'Breaks', label: 'Breaks', icon: '☕' },
  { id: 'Leisure', label: 'Leisure', icon: '🎮' },
  { id: 'Wellness', label: 'Wellness', icon: '🌿' }
];

export const Shop = () => {
  const dispatch = useDispatch();
  const playerStats = useSelector(selectPlayerStats);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [confirmItem, setConfirmItem] = useState(null);

  const visibleItems = useMemo(() => {
    if (categoryFilter === 'All') return SHOP_ITEMS;
    return SHOP_ITEMS.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const initiatePurchase = (item) => {
    if (playerStats.coins < item.cost) {
      triggerToast('Insufficient Gold', `You need ${item.cost} Coins. Slay more quests to earn gold!`, '⚠️');
      return;
    }
    setConfirmItem(item);
  };

  const confirmPurchase = () => {
    if (!confirmItem) return;
    dispatch(deductCoins(confirmItem.cost));
    triggerToast('Reward Claimed!', `Enjoy your ${confirmItem.name}! -${confirmItem.cost} Coins.`, confirmItem.icon);
    setConfirmItem(null);
  };

  return (
    <div>
      <div className="page-header">
        <span className="page-badge">🛒 ADVENTURER&apos;S BAZAAR</span>
        <h2 className="page-title">REWARD SHOP</h2>
        <p className="page-description">
          Exchange your hard-earned gold coins for well-deserved real-world treats, breaks, and guilt-free leisure.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <Tabs tabs={SHOP_TABS} activeTab={categoryFilter} onChange={setCategoryFilter} />

        <span
          className="coin-count"
          style={{ fontSize: '1.05rem', padding: '8px 16px', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid var(--border-gold)', borderRadius: 'var(--radius-md)' }}
        >
          Available Balance: 🪙 {playerStats.coins} COINS
        </span>
      </div>

      <div className="realm-grid">
        {visibleItems.map((item) => (
          <div key={item.id} className="realm-card realm-shop" style={{ cursor: 'default' }}>
            <div className="realm-card-icon">{item.icon}</div>
            <div className="realm-card-content">
              <h3>{item.name}</h3>
              <p>{item.desc}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 700 }}>🪙 {item.cost} Coins</span>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => initiatePurchase(item)}
                  style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                >
                  Claim Reward
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(confirmItem)}
        onClose={() => setConfirmItem(null)}
        title="Confirm Reward Redemption"
        icon={confirmItem ? confirmItem.icon : '🛒'}
        footer={
          confirmItem && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-cancel-inline" onClick={() => setConfirmItem(null)}>
                Cancel
              </button>
              <button type="button" className="btn-save-inline" onClick={confirmPurchase}>
                Spend 🪙 {confirmItem.cost} Coins
              </button>
            </div>
          )
        }
      >
        {confirmItem && (
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Redeem <strong>{confirmItem.name}</strong> for <strong>{confirmItem.cost} Gold Coins</strong>? Remaining balance will be <strong>{playerStats.coins - confirmItem.cost} Coins</strong>.
          </p>
        )}
      </Modal>
    </div>
  );
};

export default Shop;
