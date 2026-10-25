import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addRewards } from '../store/playerSlice';
import { triggerToast } from '../components/Toast';

export const StudySanctuary = () => {
  const dispatch = useDispatch();

  // Pomodoro Timer State (25 mins default)
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Computer Networks');

  useEffect(() => {
    let timer = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      dispatch(addRewards({ xp: 50, coins: 30 }));
      triggerToast('Focus Session Complete!', 'Splendid discipline! +50 XP and +30 Coins awarded!', '🎉');
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, dispatch]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
    if (!isRunning) {
      triggerToast('Focus Shield Activated', `Concentration timer started for ${selectedSubject}!`, '📚');
    }
  };

  const resetTimer = (minutes = 25) => {
    setIsRunning(false);
    setTimeLeft(minutes * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div>
      <div className="page-header">
        <span className="page-badge">📚 ARCANE LIBRARY</span>
        <h2 className="page-title">STUDY SANCTUARY</h2>
        <p className="page-description">Deep focus chamber protected by mana wards. Engage Pomodoro timers to revise subjects and earn study XP.</p>
      </div>

      <div className="study-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Timer Card */}
        <div className="hub-card" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <h3 className="hub-card-title" style={{ justifyContent: 'center', marginBottom: '16px' }}>
            <span>⏳</span> Focus Pomodoro Timer
          </h3>

          <div style={{ fontSize: '3.6rem', fontFamily: 'var(--font-heading)', color: 'var(--color-cyan)', textShadow: '0 0 20px rgba(56, 189, 248, 0.4)', margin: '20px 0' }}>
            {formatTime(timeLeft)}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label className="form-label">Active Focus Subject</label>
            <select
              className="form-control"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={{ maxWidth: '300px', margin: '0 auto' }}
            >
              <option value="Computer Networks">🌐 Computer Networks & Protocols</option>
              <option value="Database Systems">💾 Database Management Systems</option>
              <option value="Operating Systems">⚙️ Operating Systems & Kernels</option>
              <option value="React Frontend">⚛️ React 18 & State Architecture</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={toggleTimer}
            >
              <span>{isRunning ? '⏸️' : '▶️'}</span> {isRunning ? 'PAUSE TIMER' : 'START FOCUS'}
            </button>
            <button
              type="button"
              className="btn-delete"
              onClick={() => resetTimer(25)}
              style={{ width: 'auto', padding: '10px 18px', borderRadius: 'var(--radius-sm)' }}
            >
              🔄 Reset (25m)
            </button>
            <button
              type="button"
              className="btn-delete"
              onClick={() => resetTimer(5)}
              style={{ width: 'auto', padding: '10px 18px', borderRadius: 'var(--radius-sm)' }}
            >
              ☕ Short Break (5m)
            </button>
          </div>
        </div>

        {/* Study Subject Tracker Card */}
        <div className="hub-card">
          <div className="hub-card-header">
            <h3 className="hub-card-title"><span>📖</span> Subject Revision Deck</h3>
            <span className="priority-chip priority-normal">4 Tracked</span>
          </div>

          <ul className="hub-task-list">
            <li className="hub-task-item">
              <span className="hub-task-name"><span>🌐</span> Computer Networks</span>
              <span className="priority-chip priority-high">3 Sessions</span>
            </li>
            <li className="hub-task-item">
              <span className="hub-task-name"><span>💾</span> Database Normalization</span>
              <span className="priority-chip priority-medium">2 Sessions</span>
            </li>
            <li className="hub-task-item">
              <span className="hub-task-name"><span>⚙️</span> OS Memory Management</span>
              <span className="priority-chip priority-normal">1 Session</span>
            </li>
            <li className="hub-task-item">
              <span className="hub-task-name"><span>⚛️</span> Redux Toolkit & Hooks</span>
              <span className="priority-chip priority-high">5 Sessions</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default StudySanctuary;
