import { createSlice } from '@reduxjs/toolkit';

const STARTER_QUESTS = [
  {
    id: 'quest-starter-1',
    name: 'Slay the Java Exception Handling Assignment',
    priority: 'High',
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    estimatedTime: '2 hours',
    completed: false,
    createdAt: Date.now() - 3600000
  },
  {
    id: 'quest-starter-2',
    name: 'Read Database Normalization Scrolls',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16),
    estimatedTime: '1.5 hours',
    completed: false,
    createdAt: Date.now() - 7200000
  },
  {
    id: 'quest-starter-3',
    name: 'Morning Meditation & Focus Ritual',
    priority: 'Low',
    dueDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString().slice(0, 16), // Overdue for demo
    estimatedTime: '30 mins',
    completed: false,
    createdAt: Date.now() - 10800000
  }
];

const loadInitialQuests = () => {
  try {
    const saved = localStorage.getItem('aether_redux_quests');
    return saved ? JSON.parse(saved) : STARTER_QUESTS;
  } catch (e) {
    return STARTER_QUESTS;
  }
};

const initialState = {
  items: loadInitialQuests(),
  filter: 'all', // 'all' | 'active' | 'completed'
  searchQuery: '',
  sortBy: 'due-date', // 'due-date' | 'priority' | 'created-newest' | 'created-oldest'
  editingTaskId: null
};

export const questsSlice = createSlice({
  name: 'quests',
  initialState,
  reducers: {
    addQuest: (state, action) => {
      const newQuest = {
        id: 'quest-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        name: action.payload.name.trim(),
        priority: action.payload.priority || 'Medium',
        dueDate: action.payload.dueDate || '',
        estimatedTime: action.payload.estimatedTime || '1 hour',
        completed: false,
        createdAt: Date.now()
      };
      state.items.unshift(newQuest);
      localStorage.setItem('aether_redux_quests', JSON.stringify(state.items));
    },

    updateQuest: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.items.findIndex(q => q.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updates, updatedAt: Date.now() };
        state.editingTaskId = null;
        localStorage.setItem('aether_redux_quests', JSON.stringify(state.items));
      }
    },

    deleteQuest: (state, action) => {
      state.items = state.items.filter(q => q.id !== action.payload);
      localStorage.setItem('aether_redux_quests', JSON.stringify(state.items));
    },

    toggleQuest: (state, action) => {
      const quest = state.items.find(q => q.id === action.payload);
      if (quest) {
        quest.completed = !quest.completed;
        localStorage.setItem('aether_redux_quests', JSON.stringify(state.items));
      }
    },

    setFilter: (state, action) => {
      state.filter = action.payload;
    },

    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },

    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },

    setEditingTaskId: (state, action) => {
      state.editingTaskId = action.payload;
    },

    markAllDone: (state) => {
      state.items.forEach(q => { q.completed = true; });
      localStorage.setItem('aether_redux_quests', JSON.stringify(state.items));
    },

    clearCompleted: (state) => {
      state.items = state.items.filter(q => !q.completed);
      localStorage.setItem('aether_redux_quests', JSON.stringify(state.items));
    }
  }
});

export const {
  addQuest,
  updateQuest,
  deleteQuest,
  toggleQuest,
  setFilter,
  setSearchQuery,
  setSortBy,
  setEditingTaskId,
  markAllDone,
  clearCompleted
} = questsSlice.actions;

// Derived State Selectors
export const selectAllQuests = (state) => state.quests.items;

export const selectQuestStats = (state) => {
  const quests = state.quests.items;
  const total = quests.length;
  let completed = 0;
  let overdue = 0;
  const now = Date.now();

  quests.forEach(q => {
    if (q.completed) {
      completed++;
    } else if (q.dueDate && new Date(q.dueDate).getTime() < now) {
      overdue++;
    }
  });

  const pending = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, pending, overdue, percent };
};

export const selectVisibleQuests = (state) => {
  const { items, filter, searchQuery, sortBy } = state.quests;
  let result = [...items];

  // 1. Filter
  if (filter === 'active') {
    result = result.filter(q => !q.completed);
  } else if (filter === 'completed') {
    result = result.filter(q => q.completed);
  }

  // 2. Search
  if (searchQuery && searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter(task =>
      task.name.toLowerCase().includes(q) ||
      (task.priority && task.priority.toLowerCase().includes(q)) ||
      (task.estimatedTime && task.estimatedTime.toLowerCase().includes(q))
    );
  }

  // 3. Sort
  const priorityWeight = { High: 3, Medium: 2, Low: 1, Normal: 2 };
  result.sort((a, b) => {
    if (sortBy === 'priority') {
      return (priorityWeight[b.priority] || 1) - (priorityWeight[a.priority] || 1);
    } else if (sortBy === 'created-newest') {
      return (b.createdAt || 0) - (a.createdAt || 0);
    } else if (sortBy === 'created-oldest') {
      return (a.createdAt || 0) - (b.createdAt || 0);
    } else {
      // Due Date (urgent first)
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
  });

  return result;
};

export default questsSlice.reducer;
