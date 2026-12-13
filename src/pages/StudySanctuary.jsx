import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { addRewards } from '../store/playerSlice';
import {
  addStudySession,
  toggleStudySession,
  deleteStudySession,
  selectStudySessions
} from '../store/studySlice';
import { triggerToast } from '../components/Toast';
import { useDebounce } from '../hooks/useDebounce';
import { searchArcaneLibrary } from '../services/api';
import Tabs from '../components/Tabs';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';

export const StudySanctuary = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { section } = useParams();

  const studySessions = useSelector(selectStudySessions);
  const activeTab = section === 'library' ? 'library' : 'focus';

  // Pomodoro Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Computer Networks');
  const timerRef = useRef(null);

  // Controlled Study Session Form State
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState('1 hour');
  const [priority, setPriority] = useState('High');
  const [formError, setFormError] = useState('');

  // Arcane Library REST API State
  const libraryInputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('JavaScript React');
  const debouncedQuery = useDebounce(searchTerm, 400);
  const [apiPage, setApiPage] = useState(1);
  const [books, setBooks] = useState([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [apiStatus, setApiStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  const [apiError, setApiError] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  // Pomodoro interval effect
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      dispatch(addRewards({ xp: 50, coins: 30 }));
      triggerToast('Focus Session Complete!', 'Splendid discipline! +50 XP and +30 Coins awarded!', '🎉');
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft, dispatch]);

  // Fetch Arcane Library books when debouncedQuery or apiPage changes (while on library tab)
  const fetchBooks = useCallback(async (query, page, signal) => {
    const clean = (query || '').trim();
    if (!clean) {
      setBooks([]);
      setTotalBooks(0);
      setTotalPages(1);
      setApiStatus('empty');
      return;
    }

    setApiStatus('loading');
    setApiError('');
    try {
      const res = await searchArcaneLibrary({ query: clean, page, limit: 6, signal });
      setBooks(res.docs);
      setTotalBooks(res.total);
      setTotalPages(res.totalPages);
      setApiStatus(res.docs.length === 0 ? 'empty' : 'success');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setApiError(err.message || 'Unable to reach Arcane Library API.');
      setApiStatus('error');
    }
  }, []);

  useEffect(() => {
    if (activeTab !== 'library') return;
    const controller = new AbortController();
    fetchBooks(debouncedQuery, apiPage, controller.signal);
    return () => controller.abort();
  }, [activeTab, debouncedQuery, apiPage, fetchBooks]);

  const handleTabChange = (tabId) => {
    navigate(tabId === 'library' ? '/study/library' : '/study');
  };

  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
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

  const handleAddSession = (e) => {
    e.preventDefault();
    if (!subject.trim() || !topic.trim()) {
      setFormError('Both Subject and Topic are required to schedule a study session.');
      return;
    }

    setFormError('');
    dispatch(addStudySession({ subject, topic, duration, priority }));
    triggerToast('Study Session Scheduled', `${subject} — ${topic} added to your deck.`, '📖');
    setSubject('');
    setTopic('');
    setDuration('1 hour');
  };

  const handleToggleSession = (session) => {
    dispatch(toggleStudySession(session.id));
    if (!session.completed) {
      dispatch(addRewards({ xp: 25, coins: 15 }));
      triggerToast('Revision Mastered!', `Completed "${session.subject}" (+25 XP, +15 Coins)!`, '🎓');
    }
  };

  const handleSaveBookAsStudy = (book) => {
    dispatch(
      addStudySession({
        subject: book.title.slice(0, 45),
        topic: `Author: ${book.author} (${book.firstPublishYear})`,
        duration: '1 hour',
        priority: 'Medium'
      })
    );
    triggerToast('Tome Added to Deck!', `"${book.title}" scheduled in your Study Deck.`, '📚');
    setSelectedBook(null);
  };

  const studyStats = useMemo(() => {
    const total = studySessions.length;
    const completed = studySessions.filter((s) => s.completed).length;
    return { total, completed };
  }, [studySessions]);

  const tabsConfig = useMemo(
    () => [
      { id: 'focus', label: 'Focus Chamber & Deck', icon: '⏳', badge: studyStats.total },
      { id: 'library', label: 'Arcane Library Search (REST API)', icon: '🌐' }
    ],
    [studyStats.total]
  );

  return (
    <div>
      <div className="page-header">
        <span className="page-badge">📚 ARCANE LIBRARY & FOCUS CHAMBER</span>
        <h2 className="page-title">STUDY SANCTUARY</h2>
        <p className="page-description">
          Deep focus chamber protected by mana wards. Revise subjects with the Pomodoro timer or explore real academic books via the Arcane Library REST API.
        </p>
      </div>

      {/* Reusable Tabs Component (synced with /study & /study/library routes) */}
      <Tabs tabs={tabsConfig} activeTab={activeTab} onChange={handleTabChange} />

      {activeTab === 'focus' ? (
        <>
          {/* Add Study Session Controlled Form */}
          <section className="form-panel" style={{ marginBottom: '26px' }}>
            <h3 className="form-title"><span>📖</span> Log Study Revision Session</h3>
            <form onSubmit={handleAddSession} noValidate>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="study-subject">Subject</label>
                  <input
                    type="text"
                    id="study-subject"
                    className={`form-control ${formError && !subject.trim() ? 'input-error' : ''}`}
                    placeholder="e.g. Data Structures"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (formError) setFormError('');
                    }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="study-topic">Topic</label>
                  <input
                    type="text"
                    id="study-topic"
                    className={`form-control ${formError && !topic.trim() ? 'input-error' : ''}`}
                    placeholder="e.g. Trees & Graph Traversal"
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value);
                      if (formError) setFormError('');
                    }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="study-duration">Study Duration</label>
                  <input
                    type="text"
                    id="study-duration"
                    className="form-control"
                    placeholder="e.g. 1 hour"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="study-priority">Priority</label>
                  <select
                    id="study-priority"
                    className="form-control"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="High">🔴 High</option>
                    <option value="Medium">🟡 Medium</option>
                    <option value="Low">🟢 Low</option>
                  </select>
                </div>
              </div>
              {formError && <p className="field-error-msg" style={{ marginBottom: '10px' }}>{formError}</p>}
              <button type="submit" className="btn-primary">
                <span>➕</span> ADD STUDY SESSION
              </button>
            </form>
          </section>

          <div className="study-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {/* Pomodoro Timer Card */}
            <div className="hub-card" style={{ textAlign: 'center', padding: '32px 24px' }}>
              <h3 className="hub-card-title" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                <span>⏳</span> Focus Pomodoro Timer
              </h3>

              <div style={{ fontSize: '3.6rem', fontFamily: 'var(--font-heading)', color: 'var(--color-cyan)', textShadow: '0 0 20px rgba(56, 189, 248, 0.4)', margin: '20px 0' }}>
                {formatTime(timeLeft)}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label className="form-label" htmlFor="pomodoro-subject">Active Focus Subject</label>
                <select
                  id="pomodoro-subject"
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

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn-primary" onClick={toggleTimer}>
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
                <h3 className="hub-card-title"><span>📖</span> Today&apos;s Study Plan</h3>
                <span className="priority-chip priority-normal">
                  {studyStats.completed} / {studyStats.total} Done
                </span>
              </div>

              <ul className="hub-task-list">
                {studySessions.length === 0 ? (
                  <li className="hub-task-item" style={{ justifyContent: 'center', color: 'var(--text-secondary)', padding: '20px' }}>
                    No study sessions scheduled. Add one above or import from the Arcane Library!
                  </li>
                ) : (
                  studySessions.map((session) => (
                    <li key={session.id} className="hub-task-item" style={{ opacity: session.completed ? 0.65 : 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <input
                          type="checkbox"
                          className="quest-custom-checkbox"
                          checked={session.completed}
                          onChange={() => handleToggleSession(session)}
                          aria-label={`Complete ${session.subject}`}
                        />
                        <div>
                          <div className="hub-task-name" style={session.completed ? { textDecoration: 'line-through' } : {}}>
                            {session.subject}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {session.topic} • {session.duration}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => dispatch(deleteStudySession(session.id))}
                        aria-label={`Delete ${session.subject}`}
                        title="Remove session"
                      >
                        ✕
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </>
      ) : (
        /* TAB 2: ARCANE LIBRARY REST API EXPLORER */
        <section className="form-panel" aria-label="Arcane Library REST API">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <div>
              <h3 className="form-title" style={{ marginBottom: '4px' }}><span>🌐</span> Arcane Library Reference Search</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Powered by Open Library REST API with debounced search, pagination, and async error handling.
              </p>
            </div>
            <button
              type="button"
              className="btn-oracle-refresh"
              onClick={() => fetchBooks(debouncedQuery, apiPage)}
              disabled={apiStatus === 'loading'}
            >
              🔄 Refresh API
            </button>
          </div>

          {/* Search Input with Ref & Debounce */}
          <div className="search-input-box" style={{ maxWidth: '100%', marginBottom: '20px' }}>
            <span className="search-icon">🔍</span>
            <input
              ref={libraryInputRef}
              type="text"
              aria-label="Search reference books"
              placeholder="Search textbooks or topics (e.g. Algorithms, React, Operating Systems)..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setApiPage(1);
              }}
            />
            {searchTerm && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => {
                  setSearchTerm('');
                  if (libraryInputRef.current) libraryInputRef.current.focus();
                }}
                title="Clear search"
              >
                ✖
              </button>
            )}
          </div>

          {/* Loading State */}
          {apiStatus === 'loading' && (
            <div className="api-state-box api-loading-state" role="status" style={{ padding: '40px 20px' }}>
              <div className="arcane-spinner-sm" aria-hidden="true"></div>
              <span>Searching the Arcane Library archives...</span>
            </div>
          )}

          {/* Error + Retry State */}
          {apiStatus === 'error' && (
            <div className="api-state-box api-error-state" role="alert" style={{ padding: '32px 20px' }}>
              <p>⚠️ {apiError}</p>
              <button
                type="button"
                className="btn-retry-api"
                onClick={() => fetchBooks(debouncedQuery, apiPage)}
              >
                🔄 Retry Search
              </button>
            </div>
          )}

          {/* Empty State */}
          {apiStatus === 'empty' && (
            <div className="empty-quest-state">
              <span className="empty-icon">📜</span>
              <h4>No Ancient Tomes Found</h4>
              <p>Try entering a keyword like &ldquo;JavaScript&rdquo;, &ldquo;Algorithms&rdquo;, or &ldquo;Databases&rdquo;.</p>
            </div>
          )}

          {/* Success State */}
          {apiStatus === 'success' && (
            <>
              <div className="realm-grid">
                {books.map((book) => (
                  <article key={book.key} className="realm-card realm-study" style={{ cursor: 'default' }}>
                    <div className="realm-card-icon">📘</div>
                    <div className="realm-card-content">
                      <h3>{book.title}</h3>
                      <p>
                        <strong>Author:</strong> {book.author}
                        <br />
                        <strong>First Published:</strong> {book.firstPublishYear}
                      </p>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-save-inline"
                          onClick={() => setSelectedBook(book)}
                        >
                          👁️ Inspect Tome
                        </button>
                        <button
                          type="button"
                          className="btn-cancel-inline"
                          onClick={() => handleSaveBookAsStudy(book)}
                        >
                          ➕ Study Plan
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                currentPage={apiPage}
                totalPages={totalPages}
                onPageChange={setApiPage}
                totalItems={totalBooks}
                itemLabel="tomes"
              />
            </>
          )}
        </section>
      )}

      {/* Inspect Book Modal */}
      <Modal
        isOpen={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        title={selectedBook ? selectedBook.title : 'Arcane Tome'}
        icon="📘"
        footer={
          selectedBook && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-save-inline"
                onClick={() => handleSaveBookAsStudy(selectedBook)}
              >
                📖 Add to Study Session
              </button>
              <button
                type="button"
                className="btn-cancel-inline"
                onClick={() => setSelectedBook(null)}
              >
                Close
              </button>
            </div>
          )
        }
      >
        {selectedBook && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="player-stats-content">
              <div className="player-stat-row">
                <span className="stat-label">Author(s)</span>
                <span className="stat-value">{selectedBook.author}</span>
              </div>
              <div className="player-stat-row">
                <span className="stat-label">First Published</span>
                <span className="stat-value">{selectedBook.firstPublishYear}</span>
              </div>
              <div className="player-stat-row">
                <span className="stat-label">Editions</span>
                <span className="stat-value">{selectedBook.editionCount}</span>
              </div>
            </div>
            {selectedBook.subjects.length > 0 && (
              <div>
                <p className="form-label" style={{ marginBottom: '6px' }}>Subjects</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {selectedBook.subjects.map((subj) => (
                    <span key={subj} className="priority-chip priority-normal">{subj}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StudySanctuary;
