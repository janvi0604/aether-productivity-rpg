import { createSlice } from '@reduxjs/toolkit';

const STARTER_SESSIONS = [
  {
    id: 'study-1',
    subject: 'Computer Networks',
    topic: 'TCP/IP Congestion Control & Routing',
    duration: '45 mins',
    priority: 'High',
    completed: false
  },
  {
    id: 'study-2',
    subject: 'Database Systems',
    topic: 'BCNF & 3NF Normalization',
    duration: '1 hour',
    priority: 'Medium',
    completed: false
  },
  {
    id: 'study-3',
    subject: 'React Frontend',
    topic: 'Hooks, Context API & Code Splitting',
    duration: '1 hour',
    priority: 'High',
    completed: true
  }
];

const loadInitialStudy = () => {
  try {
    const saved = localStorage.getItem('aether_redux_study');
    return saved ? JSON.parse(saved) : STARTER_SESSIONS;
  } catch {
    return STARTER_SESSIONS;
  }
};

export const studySlice = createSlice({
  name: 'study',
  initialState: {
    sessions: loadInitialStudy()
  },
  reducers: {
    addStudySession: (state, action) => {
      const newSession = {
        id: 'study-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        subject: action.payload.subject.trim(),
        topic: action.payload.topic.trim(),
        duration: action.payload.duration.trim() || '45 mins',
        priority: action.payload.priority || 'Medium',
        completed: false
      };
      state.sessions.unshift(newSession);
      localStorage.setItem('aether_redux_study', JSON.stringify(state.sessions));
    },

    toggleStudySession: (state, action) => {
      const session = state.sessions.find((s) => s.id === action.payload);
      if (session) {
        session.completed = !session.completed;
        localStorage.setItem('aether_redux_study', JSON.stringify(state.sessions));
      }
    },

    deleteStudySession: (state, action) => {
      state.sessions = state.sessions.filter((s) => s.id !== action.payload);
      localStorage.setItem('aether_redux_study', JSON.stringify(state.sessions));
    }
  }
});

export const { addStudySession, toggleStudySession, deleteStudySession } = studySlice.actions;

export const selectStudySessions = (state) => state.study.sessions;

export default studySlice.reducer;
