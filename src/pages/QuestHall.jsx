import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
  selectVisibleQuests,
  selectQuestStats
} from '../store/questsSlice';
import { addRewards } from '../store/playerSlice';
import { triggerToast } from '../components/Toast';

export const QuestHall = () => {
  const dispatch = useDispatch();
  const visibleQuests = useSelector(selectVisibleQuests);
  const questStats = useSelector(selectQuestStats);
  const currentFilter = useSelector((state) => state.quests.filter);
  const searchQuery = useSelector((state) => state.quests.searchQuery);
  const currentSort = useSelector((state) => state.quests.sortBy);
  const editingTaskId = useSelector((state) => state.quests.editingTaskId);

  // Controlled Add Form State
  const defaultDeadline = () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const hours = String(tomorrow.getHours()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:00`;
  };

  const [formName, setFormName] = useState('');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formDeadline, setFormDeadline] = useState(defaultDeadline());
  const [formTime, setFormTime] = useState('1 hour');

  // Controlled Inline Edit State
  const [editState, setEditState] = useState({
    name: '',
    priority: 'Medium',
    dueDate: '',
    estimatedTime: '1 hour'
  });

  const handleAddQuestSubmit = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;

    dispatch(addQuest({
      name: formName,
      priority: formPriority,
      dueDate: formDeadline,
      estimatedTime: formTime.trim() || '1 hour'
    }));

    triggerToast('New Bounty Dispatched!', `"${formName}" added to the board.`, '📜');

    // Reset form
    setFormName('');
    setFormPriority('Medium');
    setFormDeadline(defaultDeadline());
    setFormTime('1 hour');
  };

  const handleToggle = (quest) => {
    dispatch(toggleQuest(quest.id));

    if (!quest.completed) {
      // Award XP & Coins based on priority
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
  };

  const startEdit = (quest) => {
    dispatch(setEditingTaskId(quest.id));
    setEditState({
      name: quest.name,
      priority: quest.priority || 'Medium',
      dueDate: quest.dueDate || '',
      estimatedTime: quest.estimatedTime || '1 hour'
    });
  };

  const cancelEdit = () => {
    dispatch(setEditingTaskId(null));
  };

  const saveEdit = (id) => {
    if (!editState.name.trim()) {
      triggerToast('Error', 'Quest title cannot be empty.', '⚠️');
      return;
    }

    dispatch(updateQuest({
      id,
      updates: {
        name: editState.name.trim(),
        priority: editState.priority,
        dueDate: editState.dueDate,
        estimatedTime: editState.estimatedTime
      }
    }));

    triggerToast('Quest Updated', 'Changes saved successfully.', '💾');
  };

  const handleDelete = (id, name) => {
    dispatch(deleteQuest(id));
    triggerToast('Bounty Banished', `"${name}" removed from the board.`, '🗑️');
  };

  const handleMarkAllDone = () => {
    dispatch(markAllDone());
    dispatch(addRewards({ xp: 40, coins: 25 }));
    triggerToast('All Quests Cleared!', 'Unbelievable valor! All bounties marked completed.', '🏆');
  };

  const handleClearCompleted = () => {
    dispatch(clearCompleted());
    triggerToast('Board Purged', 'Cleared completed bounties from the board.', '🧹');
  };

  const formatDueDate = (isoString) => {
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
  };

  const isOverdue = (dueDate, completed) => {
    if (completed || !dueDate) return false;
    return new Date(dueDate).getTime() < Date.now();
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <span className="page-badge">⚔️ GUILD BOUNTY & NOTICE BOARD</span>
        <h2 className="page-title">QUEST HALL</h2>
        <p className="page-description">Accept new bounties, manage tasks with priority & deadline tracking, and earn experience & gold coins as you slay deadlines.</p>
      </div>

      {/* Add Quest Form */}
      <section className="form-panel">
        <h3 className="form-title"><span>📜</span> Dispatch New Quest</h3>

        <form onSubmit={handleAddQuestSubmit}>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label" htmlFor="quest-name">Quest / Task Title</label>
              <input
                type="text"
                id="quest-name"
                className="form-control"
                placeholder="e.g. Slay Java Assignment, Master Calculus..."
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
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

        {/* Visual Progress Bar */}
        <div className="xp-bar-bg" style={{ height: '12px', marginTop: '14px' }}>
          <div
            className="xp-bar-fill"
            style={{ width: `${questStats.percent}%`, background: 'linear-gradient(90deg, #10b981, #38bdf8)' }}
          ></div>
        </div>
      </section>

      {/* Controls: Filter Tabs, Search, Sort & Bulk Actions */}
      <section className="quest-controls-panel">
        {/* Filter Tabs */}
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

        {/* Search & Sort Bar */}
        <div className="search-sort-wrapper">
          <div className="search-input-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Live search tasks by title or keyword..."
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            />
            {searchQuery && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => dispatch(setSearchQuery(''))}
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

        {/* Bulk Actions */}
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
            onClick={handleClearCompleted}
            title="Remove completed quests"
          >
            <span>🗑️</span> Clear Completed
          </button>
        </div>
      </section>

      {/* Quests List */}
      <section>
        <div className="section-heading" style={{ textAlign: 'left', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <h3 className="section-title" style={{ fontSize: '1.4rem' }}>BOUNTY BOARD</h3>
            <p className="section-subtitle">Click anywhere to check off, or click Edit to update inline.</p>
          </div>
          <span style={{ color: 'var(--color-cyan)', fontWeight: 600, fontSize: '0.9rem' }}>
            Showing {visibleQuests.length} of {questStats.total} bounties
          </span>
        </div>

        <div className="quest-list-container">
          {visibleQuests.length === 0 ? (
            <div className="empty-quest-state">
              <span className="empty-icon">🛡️</span>
              <h4>No Quests Found</h4>
              <p>No quests match your current filter or search criteria. Dispatch one above!</p>
            </div>
          ) : (
            visibleQuests.map((task) => {
              const overdue = isOverdue(task.dueDate, task.completed);
              const isEditing = editingTaskId === task.id;

              const priorityClass = task.priority === 'High' ? 'priority-high' : (task.priority === 'Medium' ? 'priority-medium' : 'priority-normal');

              if (isEditing) {
                return (
                  <div key={task.id} className="quest-card quest-card-editing">
                    <div className="inline-edit-form">
                      <div className="form-group" style={{ marginBottom: '10px' }}>
                        <label className="form-label">Quest Title</label>
                        <input
                          type="text"
                          className="form-control"
                          value={editState.name}
                          onChange={(e) => setEditState({ ...editState, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="inline-edit-grid">
                        <div className="form-group">
                          <label className="form-label">Priority</label>
                          <select
                            className="form-control"
                            value={editState.priority}
                            onChange={(e) => setEditState({ ...editState, priority: e.target.value })}
                          >
                            <option value="High">🔴 High</option>
                            <option value="Medium">🟡 Medium</option>
                            <option value="Low">🟢 Low</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Due Date & Time</label>
                          <input
                            type="datetime-local"
                            className="form-control"
                            value={editState.dueDate}
                            onChange={(e) => setEditState({ ...editState, dueDate: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Estimated Duration</label>
                          <input
                            type="text"
                            className="form-control"
                            value={editState.estimatedTime}
                            onChange={(e) => setEditState({ ...editState, estimatedTime: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="inline-edit-actions">
                        <button type="button" className="btn-save-inline" onClick={() => saveEdit(task.id)}>
                          💾 Save Changes
                        </button>
                        <button type="button" className="btn-cancel-inline" onClick={cancelEdit}>
                          ✖ Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={task.id}
                  className={`quest-card ${task.completed ? 'quest-completed' : ''} ${overdue ? 'quest-card-overdue' : ''}`}
                >
                  <div className="quest-checkbox-wrapper">
                    <input
                      type="checkbox"
                      className="quest-custom-checkbox"
                      checked={task.completed}
                      onChange={() => handleToggle(task)}
                      title="Mark quest completed"
                    />
                  </div>

                  <div className="quest-content">
                    <div className="quest-header-row">
                      <h4 className={`quest-title ${task.completed ? 'title-completed' : ''}`}>
                        {task.name}
                      </h4>
                      <div className="quest-badges">
                        {overdue && <span className="badge-overdue">⚠️ OVERDUE</span>}
                        <span className={`priority-chip ${priorityClass}`}>{task.priority}</span>
                      </div>
                    </div>

                    <div className="quest-meta-row">
                      <span className="quest-meta-item">
                        <span className="meta-icon">📅</span>
                        <span className={overdue ? 'meta-overdue-text' : ''}>
                          Due: {formatDueDate(task.dueDate)}
                        </span>
                      </span>
                      <span className="quest-meta-item">
                        <span className="meta-icon">⏱️</span> {task.estimatedTime || '1 hr'}
                      </span>
                      {task.completed && (
                        <span className="quest-meta-item status-cleared">✓ Cleared</span>
                      )}
                    </div>
                  </div>

                  <div className="quest-card-actions">
                    <button
                      type="button"
                      className="btn-action-icon btn-edit-quest"
                      onClick={() => startEdit(task)}
                      title="Edit quest inline"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      className="btn-action-icon btn-delete-quest"
                      onClick={() => handleDelete(task.id, task.name)}
                      title="Banish quest"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};

export default QuestHall;
