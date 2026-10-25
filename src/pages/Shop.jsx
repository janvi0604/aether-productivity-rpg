import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectPlayerStats, deductCoins } from '../store/playerSlice';
import { triggerToast } from '../components/Toast';

const SHOP_ITEMS = [
  { id: 'item-1', name: 'Fresh Espresso Break', cost: 30, icon: '☕', desc: '15-minute uninterrupted tea or coffee break.' },
  { id: 'item-2', name: 'YouTube Exploration Pass', cost: 50, icon: '📺', desc: '25 minutes guilt-free video or documentary viewing.' },
  { id: 'item-3', name: 'Gaming Arena Match', cost: 80, icon: '🎮', desc: '40 minutes of your favorite gaming hobby.' },
  { id: 'item-4', name: 'Guild Feast / Favorite Snack', cost: 100, icon: '🍕', desc: 'Treat yourself to your favorite dessert or meal.' },
  { id: 'item-5', name: 'Arcane Book Episode', cost: 40, icon: '📖', desc: 'Read a chapter of your favorite fiction book.' },
  { id: 'item-6', name: 'Outdoor Walk & Sunlight', cost: 20, icon: '🌿', desc: '15 minutes fresh air walk to clear your mind.' }
];

export const Shop = () => {
  const dispatch = useDispatch();
  const playerStats = useSelector(selectPlayerStats);

  const handlePurchase = (item) => {
    if (playerStats.coins < item.cost) {
      triggerToast('Insufficient Gold', `You need ${item.cost} Coins. Slay more quests to earn gold!`, '⚠️');
      return;
    }

    dispatch(deductCoins(item.cost));
    triggerToast('Reward Claimed!', `Enjoy your ${item.name}! -${item.cost} Coins.`, item.icon);
  };

  return (
    <div>
      <div className="page-header">
        <span className="page-badge">🛒 ADVENTURER'S BAZAAR</span>
        <h2 className="page-title">REWARD SHOP</h2>
        <p className="page-description">Exchange your hard-earned gold coins for well-deserved real-world treats, breaks, and guilt-free leisure.</p>
      </div>

      <div style={{ textAlign: 'right', marginBottom: '20px' }}>
        <span className="coin-count" style={{ fontSize: '1.1rem', padding: '8px 16px', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid var(--border-gold)', borderRadius: 'var(--radius-md)' }}>
          Available Balance: 🪙 {playerStats.coins} COINS
        </span>
      </div>

      <div className="realm-grid">
        {SHOP_ITEMS.map((item) => (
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
                  onClick={() => handlePurchase(item)}
                  style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                >
                  Claim Reward
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Shop;
