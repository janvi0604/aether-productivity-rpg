import questsReducer, {
  addQuest,
  updateQuest,
  deleteQuest,
  toggleQuest,
  setFilter,
  setSearchQuery,
  setSortBy,
  selectVisibleQuests,
  selectQuestStats
} from '../store/questsSlice';

describe('questsSlice unit tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const baseState = {
    items: [
      {
        id: 'q1',
        name: 'Java Exception Assignment',
        priority: 'High',
        dueDate: '2026-12-20T10:00',
        estimatedTime: '2h',
        completed: false,
        createdAt: 100
      },
      {
        id: 'q2',
        name: 'Database Reading',
        priority: 'Low',
        dueDate: '2026-12-18T10:00',
        estimatedTime: '1h',
        completed: true,
        createdAt: 200
      }
    ],
    filter: 'all',
    searchQuery: '',
    sortBy: 'due-date',
    editingTaskId: null
  };

  test('addQuest prepends a new quest item', () => {
    const next = questsReducer(
      baseState,
      addQuest({ name: 'React Testing', priority: 'High', dueDate: '2026-12-21T12:00', estimatedTime: '1.5h' })
    );
    expect(next.items).toHaveLength(3);
    expect(next.items[0].name).toBe('React Testing');
    expect(next.items[0].completed).toBe(false);
  });

  test('toggleQuest flips completed status', () => {
    const next = questsReducer(baseState, toggleQuest('q1'));
    expect(next.items[0].completed).toBe(true);
  });

  test('updateQuest edits quest details and resets editingTaskId', () => {
    const editingState = { ...baseState, editingTaskId: 'q1' };
    const next = questsReducer(
      editingState,
      updateQuest({ id: 'q1', updates: { name: 'Updated Java Task', priority: 'Medium' } })
    );
    expect(next.items[0].name).toBe('Updated Java Task');
    expect(next.items[0].priority).toBe('Medium');
    expect(next.editingTaskId).toBeNull();
  });

  test('deleteQuest removes targeted quest', () => {
    const next = questsReducer(baseState, deleteQuest('q1'));
    expect(next.items).toHaveLength(1);
    expect(next.items[0].id).toBe('q2');
  });

  test('selectVisibleQuests applies filter, search, and sort correctly', () => {
    let state = questsReducer(baseState, setFilter('active'));
    state = questsReducer(state, setSearchQuery('java'));
    state = questsReducer(state, setSortBy('priority'));

    const visible = selectVisibleQuests({ quests: state });
    expect(visible).toHaveLength(1);
    expect(visible[0].id).toBe('q1');
  });

  test('selectQuestStats returns accurate totals and percentage', () => {
    const stats = selectQuestStats({ quests: baseState });
    expect(stats.total).toBe(2);
    expect(stats.completed).toBe(1);
    expect(stats.pending).toBe(1);
    expect(stats.percent).toBe(50);
  });
});
