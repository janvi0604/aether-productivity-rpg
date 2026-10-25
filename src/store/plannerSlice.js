import { createSlice } from '@reduxjs/toolkit';

const STARTER_ACTIVITIES = [
  {
    id: 'plan-1',
    name: 'Morning Routine & Focus Meditation',
    startTime: '08:00',
    endTime: '09:00',
    category: 'Routine',
    completed: true
  },
  {
    id: 'plan-2',
    name: 'Java Assignment Coding Sprint',
    startTime: '09:30',
    endTime: '11:30',
    category: 'Quest',
    completed: false
  },
  {
    id: 'plan-3',
    name: 'Arcane Library Study & Notes',
    startTime: '13:00',
    endTime: '14:30',
    category: 'Study',
    completed: false
  },
  {
    id: 'plan-4',
    name: 'Guild Free Time & Rest',
    startTime: '16:00',
    endTime: '17:30',
    category: 'Free Time',
    completed: false
  }
];

const loadInitialPlanner = () => {
  try {
    const saved = localStorage.getItem('aether_redux_planner');
    return saved ? JSON.parse(saved) : STARTER_ACTIVITIES;
  } catch (e) {
    return STARTER_ACTIVITIES;
  }
};

const initialState = {
  activities: loadInitialPlanner()
};

export const plannerSlice = createSlice({
  name: 'planner',
  initialState,
  reducers: {
    addActivity: (state, action) => {
      const newAct = {
        id: 'plan-' + Date.now(),
        name: action.payload.name.trim(),
        startTime: action.payload.startTime,
        endTime: action.payload.endTime,
        category: action.payload.category || 'Study',
        completed: false,
        createdAt: Date.now()
      };
      state.activities.push(newAct);
      state.activities.sort((a, b) => a.startTime.localeCompare(b.startTime));
      localStorage.setItem('aether_redux_planner', JSON.stringify(state.activities));
    },

    updateActivity: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.activities.findIndex(a => a.id === id);
      if (index !== -1) {
        state.activities[index] = { ...state.activities[index], ...updates };
        state.activities.sort((a, b) => a.startTime.localeCompare(b.startTime));
        localStorage.setItem('aether_redux_planner', JSON.stringify(state.activities));
      }
    },

    deleteActivity: (state, action) => {
      state.activities = state.activities.filter(a => a.id !== action.payload);
      localStorage.setItem('aether_redux_planner', JSON.stringify(state.activities));
    },

    toggleActivity: (state, action) => {
      const act = state.activities.find(a => a.id === action.payload);
      if (act) {
        act.completed = !act.completed;
        localStorage.setItem('aether_redux_planner', JSON.stringify(state.activities));
      }
    },

    generateSmartPlan: (state, action) => {
      // action.payload can pass active quest titles
      const activeQuests = action.payload || [];
      const highQuest = activeQuests.find(q => q.priority === 'High')?.name || 'High Priority Task Sprint';
      const secondQuest = activeQuests.find(q => q.priority !== 'High')?.name || 'Subject Deep Dive';

      state.activities = [
        {
          id: 'smart-1',
          name: 'Morning Focus Prep & Guild Review',
          startTime: '08:00',
          endTime: '09:00',
          category: 'Routine',
          completed: false
        },
        {
          id: 'smart-2',
          name: `Focus Block: ${highQuest}`,
          startTime: '09:00',
          endTime: '11:00',
          category: 'Quest',
          completed: false
        },
        {
          id: 'smart-3',
          name: 'Midday Recovery & Coffee Break',
          startTime: '11:00',
          endTime: '11:30',
          category: 'Break',
          completed: false
        },
        {
          id: 'smart-4',
          name: `Secondary Focus: ${secondQuest}`,
          startTime: '11:30',
          endTime: '13:00',
          category: 'Study',
          completed: false
        },
        {
          id: 'smart-5',
          name: 'Guild Lunch & Recharge',
          startTime: '13:00',
          endTime: '14:00',
          category: 'Break',
          completed: false
        },
        {
          id: 'smart-6',
          name: 'Project Implementation & Coding',
          startTime: '14:00',
          endTime: '16:30',
          category: 'Project',
          completed: false
        },
        {
          id: 'smart-7',
          name: 'Evening Guild Leisure & Walk',
          startTime: '17:00',
          endTime: '18:30',
          category: 'Free Time',
          completed: false
        }
      ];

      localStorage.setItem('aether_redux_planner', JSON.stringify(state.activities));
    }
  }
});

export const {
  addActivity,
  updateActivity,
  deleteActivity,
  toggleActivity,
  generateSmartPlan
} = plannerSlice.actions;

export const selectActivities = (state) => state.planner.activities;

export default plannerSlice.reducer;
