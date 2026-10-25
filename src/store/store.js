import { configureStore } from '@reduxjs/toolkit';
import questsReducer from './questsSlice';
import plannerReducer from './plannerSlice';
import playerReducer from './playerSlice';

export const store = configureStore({
  reducer: {
    quests: questsReducer,
    planner: plannerReducer,
    player: playerReducer
  }
});

export default store;
