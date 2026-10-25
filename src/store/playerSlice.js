import { createSlice } from '@reduxjs/toolkit';

const loadInitialPlayer = () => {
  try {
    const saved = localStorage.getItem('aether_redux_player');
    return saved ? JSON.parse(saved) : { level: 1, xp: 20, coins: 60, streak: 5 };
  } catch (e) {
    return { level: 1, xp: 20, coins: 60, streak: 5 };
  }
};

const initialState = loadInitialPlayer();

export const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    addRewards: (state, action) => {
      const { xp = 0, coins = 0 } = action.payload;
      state.xp += xp;
      state.coins += coins;

      // Level-up calculation
      while (state.xp >= 100) {
        state.xp -= 100;
        state.level += 1;
        state.coins += 50; // Level bonus
      }

      localStorage.setItem('aether_redux_player', JSON.stringify(state));
    },

    deductCoins: (state, action) => {
      state.coins = Math.max(0, state.coins - action.payload);
      localStorage.setItem('aether_redux_player', JSON.stringify(state));
    },

    setStats: (state, action) => {
      return { ...state, ...action.payload };
    }
  }
});

export const { addRewards, deductCoins, setStats } = playerSlice.actions;

export const selectPlayerStats = (state) => state.player;

export default playerSlice.reducer;
