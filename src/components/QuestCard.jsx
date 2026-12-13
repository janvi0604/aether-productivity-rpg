import React from 'react';

/**
 * Memoized Quest Card component (uses React.memo to prevent unnecessary re-renders).
 */
export const QuestCard = React.memo(({
  task,
  isEditing,
  overdue,
  editState,
  setEditState,
  onToggle,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onInspect,
  formatDueDate
}) => {
  const priorityClass =
    task.priority === 'High'
      ? 'priority-high'
      : task.priority === 'Medium'
      ? 'priority-medium'
      : 'priority-normal';

  if (isEditing) {
    return (
      <div className="quest-card quest-card-editing">
        <div className="inline-edit-form">
          <div className="form-group" style={{ marginBottom: '10px' }}>
            <label className="form-label">Quest Title</label>
            <input
              type="text"
              className="form-control"
              value={editState.name}
              onChange={(e) => setEditState((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>
          <div className="inline-edit-grid">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={editState.priority}
                onChange={(e) => setEditState((prev) => ({ ...prev, priority: e.target.value }))}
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
                onChange={(e) => setEditState((prev) => ({ ...prev, dueDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Estimated Duration</label>
              <input
                type="text"
                className="form-control"
                value={editState.estimatedTime}
                onChange={(e) => setEditState((prev) => ({ ...prev, estimatedTime: e.target.value }))}
              />
            </div>
          </div>
          <div className="inline-edit-actions">
            <button type="button" className="btn-save-inline" onClick={() => onSaveEdit(task.id)}>
              💾 Save Changes
            </button>
            <button type="button" className="btn-cancel-inline" onClick={onCancelEdit}>
              ✖ Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`quest-card ${task.completed ? 'quest-completed' : ''} ${overdue ? 'quest-card-overdue' : ''}`}>
      <div className="quest-checkbox-wrapper">
        <input
          type="checkbox"
          className="quest-custom-checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
          aria-label={`Mark ${task.name} completed`}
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
          className="btn-action-icon btn-inspect-quest"
          onClick={() => onInspect(task.id)}
          title="Inspect quest details"
          aria-label={`Inspect ${task.name}`}
        >
          👁️
        </button>
        <button
          type="button"
          className="btn-action-icon btn-edit-quest"
          onClick={() => onStartEdit(task)}
          title="Edit quest inline"
          aria-label={`Edit ${task.name}`}
        >
          ✏️
        </button>
        <button
          type="button"
          className="btn-action-icon btn-delete-quest"
          onClick={() => onDelete(task.id, task.name)}
          title="Banish quest"
          aria-label={`Delete ${task.name}`}
        >
          🗑️
        </button>
      </div>
    </div>
  );
});

QuestCard.displayName = 'QuestCard';

export default QuestCard;
