import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
  addQuest,
  updateQuest,
  deleteQuest,
  toggleQuest,
  setFilter,
  setSearchQuery,
  setSortBy,
  setEditingTaskId,
  markAllDone,
  clearCompleted,
  selectAllQuests,
  selectVisibleQuests,
  selectQuestStats
} from '../store/questsSlice';
import { addRewards } from '../store/playerSlice';
import { triggerToast } from '../components/Toast';
import { useDebounce } from '../hooks/useDebounce';
import QuestCard from '../components/QuestCard';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';

const ITEMS_PER_PAGE = 5;

const defaultDeadline = () => {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  const hours = String(tomorrow.getHours()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:00`;
};

export const QuestHall = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { questId } = useParams();

  const allQuests = useSelector(selectAllQuests);
  const visibleQuests = useSelector(selectVisibleQuests);
  const questStats = useSelector(selectQuestStats);
  const currentFilter = useSelector((state) => state.quests.filter);
  const reduxSearchQuery = useSelector((state) => state.quests.searchQuery);
  const currentSort = useSelector((state) => state.quests.sortBy);
  const editingTaskId = useSelector((state) => state.quests.editingTaskId);

  // Refs for DOM focus management
  const searchInputRef = useRef(null);

  // Controlled Add Form State & Validation
  const [formName, setFormName] = useState('');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formDeadline, setFormDeadline] = useState(defaultDeadline);
  const [formTime, setFormTime] = useState('1 hour');
  const [formError, setFormError] = useState('');

  // Debounced Search State
  const [localSearch, setLocalSearch] = useState(reduxSearchQuery || '');
  const debouncedSearch = useDebounce(localSearch, 250);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Clear Completed Confirm Modal State
  const [showClearModal, setShowClearModal] = useState(false);

  // Controlled Inline Edit State
  const [editState, setEditState] = useState({
    name: '',
    priority: 'Medium',
    dueDate: '',
    estimatedTime: '1 hour'
  });

  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch));
    setCurrentPage(1);
  }, [debouncedSearch, dispatch]);

  // Reset to page 1 when filter or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [currentFilter, currentSort]);

  // Memoized pagination slice
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(visibleQuests.length / ITEMS_PER_PAGE));
  }, [visibleQuests.length]);

  const paginatedQuests = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return visibleQuests.slice(start, start + ITEMS_PER_PAGE);
  }, [visibleQuests, currentPage, totalPages]);

  // Dynamic route lookup for /quests/:questId
  const inspectedQuest = useMemo(() => {
    if (!questId) return null;
    return allQuests.find((q) => q.id === questId) || null;
  }, [questId, allQuests]);

  const handleAddQuestSubmit = (e) => {
    e.preventDefault();
    const trimmed = formName.trim();
    if (!trimmed) {
      setFormError('Quest title is required before dispatching.');
      return;
    }
    if (trimmed.length < 3) {
      setFormError('Quest title must be at least 3 characters long.');
      return;
    }

    setFormError('');
    dispatch(
      addQuest({
        name: trimmed,
        priority: formPriority,
        dueDate: formDeadline,
        estimatedTime: formTime.trim() || '1 hour'
      })
    );

    triggerToast('New Bounty Dispatched!', `"${trimmed}" added to the board.`, '📜');
    setFormName('');
    setFormPriority('Medium');
    setFormDeadline(defaultDeadline());
    setFormTime('1 hour');
  };

  const handleToggle = useCallback(
    (quest) => {
      dispatch(toggleQuest(quest.id));

      if (!quest.completed) {
        let xpGain = 20;
        let coinGain = 10;
        if (quest.priority === 'High') {
          xpGain = 35;
          coinGain = 20;
        } else if (quest.priority === 'Low') {
          xpGain = 10;
          coinGain = 5;
        }

        dispatch(addRewards({ xp: xpGain, coins: coinGain }));
        triggerToast('Quest Completed!', `Slayed "${quest.name}" (+${xpGain} XP, +${coinGain} Coins)!`, '⚔️');
      } else {
        triggerToast('Quest Re-activated', `Returned "${quest.name}" to active status.`, '🔄');
      }
    },
    [dispatch]
  );

  const startEdit = useCallback(
    (quest) => {
      dispatch(setEditingTaskId(quest.id));
      setEditState({
        name: quest.name,
        priority: quest.priority || 'Medium',
        dueDate: quest.dueDate || '',
        estimatedTime: quest.estimatedTime || '1 hour'
      });
    },
    [dispatch]
  );

  const cancelEdit = useCallback(() => {
    dispatch(setEditingTaskId(null));
  }, [dispatch]);

  const saveEdit = useCallback(
    (id) => {
      if (!editState.name.trim()) {
        triggerToast('Error', 'Quest title cannot be empty.', '⚠️');
        return;
      }

      dispatch(
        updateQuest({
          id,
          updates: {
            name: editState.name.trim(),
            priority: editState.priority,
            dueDate: editState.dueDate,
            estimatedTime: editState.estimatedTime
          }
        })
      );

      triggerToast('Quest Updated', 'Changes saved successfully.', '💾');
    },
    [dispatch, editState]
  );

  const handleDelete = useCallback(
    (id, name) => {
      dispatch(deleteQuest(id));
      if (questId === id) {
        navigate('/quests');
      }
      triggerToast('Bounty Banished', `"${name}" removed from the board.`, '🗑️');
    },
    [dispatch, navigate, questId]
  );

  const handleInspect = useCallback(
    (id) => {
      navigate(`/quests/${id}`);
    },
    [navigate]
  );

  const handleMarkAllDone = () => {
    dispatch(markAllDone());
    dispatch(addRewards({ xp: 40, coins: 25 }));
    triggerToast('All Quests Cleared!', 'Unbelievable valor! All bounties marked completed.', '🏆');
  };

  const confirmClearCompleted = () => {
    dispatch(clearCompleted());
    setShowClearModal(false);
    triggerToast('Board Purged', 'Cleared completed bounties from the board.', '🧹');
  };

  const formatDueDate = useCallback((isoString) => {
    if (!isoString) return 'No deadline set';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }, []);

  const isOverdue = useCallback((dueDate, completed) => {
    if (completed || !dueDate) return false;
    return new Date(dueDate).getTime() < Date.now();
  }, []);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <span className="page-badge">⚔️ GUILD BOUNTY & NOTICE BOARD</span>
        <h2 className="page-title">QUEST HALL</h2>
        <p className="page-description">
          Accept new bounties, manage tasks with priority & deadline tracking, and earn experience & gold coins as you slay deadlines.
        </p>
      </div>

      {/* Add Quest Form */}
      <section className="form-panel">
        <h3 className="form-title"><span>📜</span> Dispatch New Quest</h3>

        <form onSubmit={handleAddQuestSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label" htmlFor="quest-name">Quest / Task Title</label>
              <input
                type="text"
                id="quest-name"
                className={`form-control ${formError ? 'input-error' : ''}`}
                placeholder="e.g. Slay Java Assignment, Master Calculus..."
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value);
                  if (formError) setFormError('');
                }}
                required
              />
              {formError && <span className="field-error-msg">{formError}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quest-priority">Priority Level</label>
              <select
                id="quest-priority"
                className="form-control"
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value)}
              >
                <option value="High">🔴 High Priority (+35 XP, +20 Coins)</option>
                <option value="Medium">🟡 Medium Priority (+20 XP, +10 Coins)</option>
                <option value="Low">🟢 Low Priority (+10 XP, +5 Coins)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quest-deadline">Due Date & Time</label>
              <input
                type="datetime-local"
                id="quest-deadline"
                className="form-control"
                value={formDeadline}
                onChange={(e) => setFormDeadline(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quest-time">Estimated Duration</label>
              <input
                type="text"
                id="quest-time"
                className="form-control"
                placeholder="e.g. 2 hours"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '8px' }}>
            <span>⚔️</span> POST BOUNTY TO BOARD
          </button>
        </form>
      </section>

      {/* Progress Summary Card */}
      <section className="quest-summary-card">
        <div className="summary-header">
          <div className="summary-title-group">
            <span className="summary-icon">📊</span>
            <div>
              <h4 className="summary-heading">Bounty Completion Summary</h4>
              <p className="summary-subtext">
                {questStats.completed} of {questStats.total} Quests Completed ({questStats.percent}%)
              </p>
            </div>
          </div>
          <div className="summary-stats-pills">
            <span className="pill pill-pending">⏳ {questStats.pending} Pending</span>
            <span className="pill pill-completed">✓ {questStats.completed} Completed</span>
            {questStats.overdue > 0 && (
              <span className="pill pill-overdue">⚠️ {questStats.overdue} Overdue</span>
            )}
          </div>
        </div>

        <div className="xp-bar-bg" style={{ height: '12px', marginTop: '14px' }}>
          <div
            className="xp-bar-fill"
            style={{ width: `${questStats.percent}%`, background: 'linear-gradient(90deg, #10b981, #38bdf8)' }}
          ></div>
        </div>
      </section>

      {/* Controls: Filter Tabs, Debounced Search, Sort & Bulk Actions */}
      <section className="quest-controls-panel">
        <div className="filter-tabs-wrapper">
          <button
            type="button"
            className={`filter-tab-btn ${currentFilter === 'all' ? 'active' : ''}`}
            onClick={() => dispatch(setFilter('all'))}
          >
            All <span className="tab-count">{questStats.total}</span>
          </button>
          <button
            type="button"
            className={`filter-tab-btn ${currentFilter === 'active' ? 'active' : ''}`}
            onClick={() => dispatch(setFilter('active'))}
          >
            Active <span className="tab-count">{questStats.pending}</span>
          </button>
          <button
            type="button"
            className={`filter-tab-btn ${currentFilter === 'completed' ? 'active' : ''}`}
            onClick={() => dispatch(setFilter('completed'))}
          >
            Completed <span className="tab-count">{questStats.completed}</span>
          </button>
        </div>

        <div className="search-sort-wrapper">
          <div className="search-input-box">
            <span className="search-icon">🔍</span>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Debounced search by title or priority..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
            {localSearch && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => {
                  setLocalSearch('');
                  if (searchInputRef.current) searchInputRef.current.focus();
                }}
                title="Clear search"
              >
                ✖
              </button>
            )}
          </div>

          <div className="sort-select-box">
            <label htmlFor="quest-sort-select">Sort by:</label>
            <select
              id="quest-sort-select"
              value={currentSort}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
            >
              <option value="due-date">📅 Due Date (Urgent First)</option>
              <option value="priority">🔥 Priority (High → Low)</option>
              <option value="created-newest">✨ Creation (Newest First)</option>
              <option value="created-oldest">⏳ Creation (Oldest First)</option>
            </select>
          </div>
        </div>

        <div className="bulk-actions-wrapper">
          <button
            type="button"
            className="btn-bulk btn-mark-all"
            onClick={handleMarkAllDone}
            title="Complete all quests"
          >
            <span>✓</span> Mark All Done
          </button>
          <button
            type="button"
            className="btn-bulk btn-clear-done"
            onClick={() => {
              if (questStats.completed === 0) {
                triggerToast('Nothing to Clear', 'No completed bounties to remove.', 'ℹ️');
                return;
              }
              setShowClearModal(true);
            }}
            title="Remove completed quests"
          >
            <span>🗑️</span> Clear Completed
          </button>
        </div>
      </section>

      {/* Quests List */}
      <section>
        <div
          className="section-heading"
          style={{ textAlign: 'left', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}
        >
          <div>
            <h3 className="section-title" style={{ fontSize: '1.4rem' }}>BOUNTY BOARD</h3>
            <p className="section-subtitle">Click checkbox to complete, eye icon to inspect route, or pencil to edit inline.</p>
          </div>
          <span style={{ color: 'var(--color-cyan)', fontWeight: 600, fontSize: '0.9rem' }}>
            Showing {paginatedQuests.length} of {visibleQuests.length} matching bounties
          </span>
        </div>

        <div className="quest-list-container">
          {paginatedQuests.length === 0 ? (
            <div className="empty-quest-state">
              <span className="empty-icon">🛡️</span>
              <h4>No Quests Found</h4>
              <p>No quests match your current filter or search criteria. Dispatch one above!</p>
            </div>
          ) : (
            paginatedQuests.map((task) => (
              <QuestCard
                key={task.id}
                task={task}
                isEditing={editingTaskId === task.id}
                overdue={isOverdue(task.dueDate, task.completed)}
                editState={editState}
                setEditState={setEditState}
                onToggle={handleToggle}
                onStartEdit={startEdit}
                onSaveEdit={saveEdit}
                onCancelEdit={cancelEdit}
                onDelete={handleDelete}
                onInspect={handleInspect}
                formatDueDate={formatDueDate}
              />
            ))
          )}
        </div>

        {/* Pagination Controls */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={visibleQuests.length}
          itemLabel="quests"
        />
      </section>

      {/* Dynamic Route Modal (/quests/:questId) */}
      <Modal
        isOpen={Boolean(inspectedQuest)}
        onClose={() => navigate('/quests')}
        title={inspectedQuest ? inspectedQuest.name : 'Quest Scroll'}
        icon="⚔️"
        footer={
          inspectedQuest && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-save-inline"
                onClick={() => handleToggle(inspectedQuest)}
              >
                {inspectedQuest.completed ? '🔄 Mark Active' : '✓ Complete Quest'}
              </button>
              <button
                type="button"
                className="btn-cancel-inline"
                onClick={() => navigate('/quests')}
              >
                Close
              </button>
            </div>
          )
        }
      >
        {inspectedQuest && (
          <div className="player-stats-content">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '10px' }}>
              Dynamic Route: <code>/quests/{inspectedQuest.id}</code>
            </p>
            <div className="player-stat-row">
              <span className="stat-label">Priority</span>
              <span className="stat-value">{inspectedQuest.priority}</span>
            </div>
            <div className="player-stat-row">
              <span className="stat-label">Deadline</span>
              <span className="stat-value">{formatDueDate(inspectedQuest.dueDate)}</span>
            </div>
            <div className="player-stat-row">
              <span className="stat-label">Estimated Duration</span>
              <span className="stat-value">{inspectedQuest.estimatedTime || '1 hour'}</span>
            </div>
            <div className="player-stat-row">
              <span className="stat-label">Status</span>
              <span className="stat-value" style={{ color: inspectedQuest.completed ? 'var(--color-green)' : 'var(--color-gold)' }}>
                {inspectedQuest.completed ? '✓ Completed' : '⏳ Active Bounty'}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Modal for Clear Completed */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Purge Completed Bounties?"
        icon="🧹"
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-cancel-inline" onClick={() => setShowClearModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-save-inline"
              style={{ background: 'var(--color-red)', color: '#fff' }}
              onClick={confirmClearCompleted}
            >
              Confirm Purge ({questStats.completed})
            </button>
          </div>
        }
      >
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Are you sure you want to remove all <strong>{questStats.completed}</strong> completed quests from the Bounty Board? Your earned XP and Gold Coins will remain safe!
        </p>
      </Modal>
    </div>
  );
};

export default QuestHall;
