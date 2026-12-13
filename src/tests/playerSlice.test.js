import playerReducer, { addRewards, deductCoins } from '../store/playerSlice';

describe('playerSlice unit tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('addRewards increments XP and coins without level up under 100 XP', () => {
    const initial = { level: 1, xp: 20, coins: 60, streak: 5 };
    const next = playerReducer(initial, addRewards({ xp: 35, coins: 20 }));
    expect(next.xp).toBe(55);
    expect(next.coins).toBe(80);
    expect(next.level).toBe(1);
  });

  test('addRewards triggers level up and +50 bonus coins when XP reaches 100', () => {
    const initial = { level: 1, xp: 80, coins: 60, streak: 5 };
    const next = playerReducer(initial, addRewards({ xp: 35, coins: 20 }));
    expect(next.level).toBe(2);
    expect(next.xp).toBe(15);
    expect(next.coins).toBe(130); // 60 + 20 + 50 level bonus
  });

  test('deductCoins subtracts gold and never drops below zero', () => {
    const initial = { level: 2, xp: 15, coins: 40, streak: 5 };
    const next = playerReducer(initial, deductCoins(100));
    expect(next.coins).toBe(0);
  });
});
