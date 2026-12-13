import { configureStore } from '@reduxjs/toolkit';
import questsReducer from './questsSlice';
import plannerReducer from './plannerSlice';
import playerReducer from './playerSlice';
import studyReducer from './studySlice';

export const store = configureStore({
  reducer: {
    quests: questsReducer,
    planner: plannerReducer,
    player: playerReducer,
    study: studyReducer
  }
});

export default store;
