import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addActivity,
  deleteActivity,
  toggleActivity,
  generateSmartPlan,
  selectActivities
} from '../store/plannerSlice';
import { selectAllQuests } from '../store/questsSlice';
import { triggerToast } from '../components/Toast';

export const DailyPlanner = () => {
  const dispatch = useDispatch();
  const activities = useSelector(selectActivities);
  const allQuests = useSelector(selectAllQuests);

  // Controlled Form State
  const [actName, setActName] = useState('');
  const [actStart, setActStart] = useState('09:00');
  const [actEnd, setActEnd] = useState('10:30');
  const [actCategory, setActCategory] = useState('Study');

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!actName.trim()) return;

    dispatch(addActivity({
      name: actName,
      startTime: actStart,
      endTime: actEnd,
      category: actCategory
    }));

    triggerToast('Activity Scheduled', `"${actName}" added to your daily timeline.`, '📅');
    setActName('');
  };

  const handleSmartPlan = () => {
    const activeQuests = allQuests.filter(q => !q.completed);
    dispatch(generateSmartPlan(activeQuests));
    triggerToast('✨ Smart Plan Generated', 'Weaved active quests into an optimized chronological timeline!', '🎯');
  };

  const getCategoryMeta = (category) => {
    switch (category) {
      case 'Study':
        return { icon: '📚', color: 'var(--color-cyan)' };
      case 'Quest':
        return { icon: '⚔️', color: 'var(--color-orange)' };
      case 'Project':
        return { icon: '💻', color: 'var(--color-purple)' };
      case 'Break':
        return { icon: '☕', color: 'var(--color-gold)' };
      case 'Routine':
        return { icon: '☀️', color: 'var(--color-gold)' };
      default:
        return { icon: '🌿', color: 'var(--color-green)' };
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <span className="page-badge">🗺️ CHRONICLER'S GUILD</span>
        <h2 className="page-title">TODAY'S ADVENTURE</h2>
        <p className="page-description">Organize your daily timeline. Use manual entries or let the rule-based Smart Planner organize your quests into an optimized schedule.</p>
      </div>

      {/* Add Activity Form */}
      <section className="form-panel">
        <h3 className="form-title"><span>✍️</span> Log New Daily Activity</h3>

        <form onSubmit={handleAddActivity}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="act-name">Activity Name</label>
              <input
                type="text"
                id="act-name"
                className="form-control"
                placeholder="e.g. Java Assignment, Review Notes..."
                value={actName}
                onChange={(e) => setActName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="act-start">Start Time</label>
              <input
                type="time"
                id="act-start"
                className="form-control"
                value={actStart}
                onChange={(e) => setActStart(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="act-end">End Time</label>
              <input
                type="time"
                id="act-end"
                className="form-control"
                value={actEnd}
                onChange={(e) => setActEnd(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="act-category">Category</label>
              <select
                id="act-category"
                className="form-control"
                value={actCategory}
                onChange={(e) => setActCategory(e.target.value)}
              >
                <option value="Study">📚 Study Session</option>
                <option value="Quest">⚔️ Quest / Assignment</option>
                <option value="Project">💻 Project Work</option>
                <option value="Break">☕ Coffee / Rest Break</option>
                <option value="Routine">☀️ Morning / Daily Routine</option>
                <option value="Free Time">🌿 Free Time & Gaming</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary">
            <span>➕</span> ADD TO TIMELINE
          </button>
        </form>
      </section>

      {/* Timeline Controls */}
      <div className="planner-top-actions">
        <div>
          <h3 className="section-title" style={{ fontSize: '1.4rem' }}>CHRONOLOGICAL TIMELINE</h3>
          <p className="section-subtitle">Activities automatically sort from earliest to latest.</p>
        </div>

        <button className="btn-smart-plan" onClick={handleSmartPlan}>
          <span>✨</span> GENERATE SMART PLAN
        </button>
      </div>

      {/* Vertical Timeline Container */}
      <div className="timeline-container">
        {activities.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-subtle)' }}>
            <span style={{ fontSize: '2.2rem', display: 'block', marginBottom: '8px' }}>⏳</span>
            <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', marginBottom: '6px' }}>Timeline Uncharted</h4>
            <p>No activities scheduled for today. Log an activity above or click <strong>Generate Smart Plan</strong>!</p>
          </div>
        ) : (
          activities.map((act) => {
            const meta = getCategoryMeta(act.category);

            return (
              <div key={act.id} className={`timeline-item ${act.completed ? 'timeline-completed' : ''}`}>
                <div className="timeline-time">{act.startTime}</div>
                <div
                  className="timeline-node"
                  style={{ borderColor: meta.color, boxShadow: `0 0 10px ${meta.color}` }}
                ></div>
                <div className="timeline-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                    <input
                      type="checkbox"
                      className="quest-custom-checkbox"
                      checked={act.completed}
                      onChange={() => dispatch(toggleActivity(act.id))}
                      style={{ width: '20px', height: '20px', flexShrink: 0 }}
                      title="Check off event"
                    />
                    <div>
                      <h4
                        className="timeline-activity-title"
                        style={act.completed ? { textDecoration: 'line-through', opacity: 0.6 } : {}}
                      >
                        <span>{meta.icon}</span> {act.name}
                      </h4>
                      <span className="timeline-activity-category">
                        {act.startTime} - {act.endTime} • <span style={{ color: meta.color, fontWeight: 600 }}>{act.category}</span>
                        {act.completed && <span style={{ color: 'var(--color-green)', fontWeight: 600 }}> • ✓ Done</span>}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => dispatch(deleteActivity(act.id))}
                    title="Delete event"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Algorithm Explainer Box */}
      <div className="algorithm-box">
        <h4 className="algorithm-title"><span>⚡</span> How the Smart Planner Algorithm Works</h4>
        <ul className="algorithm-list">
          <li><strong>Rule 1 — Priority Weighting:</strong> High-priority focus quests from Quest Hall are scheduled during peak morning hours (09:00 - 11:00).</li>
          <li><strong>Rule 2 — Deadline Proximity:</strong> Items with imminent deadlines are placed ahead in the scheduling queue.</li>
          <li><strong>Rule 3 — Recovery & Balance:</strong> A structured rest break (Coffee / Rest) is inserted between intense work blocks to avoid burnout.</li>
          <li><strong>Rule 4 — Chronological Sorting:</strong> All daily events are automatically sorted by start time from morning to evening.</li>
        </ul>
      </div>
    </div>
  );
};

export default DailyPlanner;
