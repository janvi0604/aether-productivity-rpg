import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { triggerToast } from '../components/Toast';

const CLASS_METADATA = {
  Scholar: { icon: '📜', perk: '+10% XP on Study Sessions' },
  Warrior: { icon: '⚔️', perk: '+20% Gold on Bounties' },
  Mage: { icon: '🧙', perk: '+15% Focus Shield' },
  Rogue: { icon: '🗡️', perk: 'Agile Deadline Dash' },
  Paladin: { icon: '🛡️', perk: 'Unbreakable Streak Shield' }
};

export const Login = () => {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, login, register, loginAsGuest, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'

  // Controlled Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Controlled Registration Form State
  const [regData, setRegData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    heroClass: 'Scholar'
  });

  // Validation Errors State
  const [errors, setErrors] = useState({});

  // ----------------------------------------------------------------------
  // Validation Helpers
  // ----------------------------------------------------------------------
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^(\+?[1-9]\d{0,3})?[-.\s]?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}$/;

  const handleRegisterChange = (field, value) => {
    setRegData(prev => ({ ...prev, [field]: value }));
    // Clear error in real-time as user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateRegisterForm = () => {
    const newErrors = {};

    // 1. Username
    const cleanUsername = regData.username.trim();
    if (!cleanUsername) {
      newErrors.username = 'Hero name is required.';
    } else if (cleanUsername.length < 3) {
      newErrors.username = 'Hero name must be at least 3 characters long.';
    } else if (!/^[a-zA-Z0-9_\s-]+$/.test(cleanUsername)) {
      newErrors.username = 'Only letters, numbers, spaces, and hyphens allowed.';
    }

    // 2. Email
    const cleanEmail = regData.email.trim();
    if (!cleanEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(cleanEmail)) {
      newErrors.email = 'Please enter a valid email format (e.g., hero@aether.realm).';
    }

    // 3. Phone Number
    const cleanPhone = regData.phone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (!cleanPhone) {
      newErrors.phone = 'Phone number is required.';
    } else if (digitsOnly.length < 10 || digitsOnly.length > 13 || !phoneRegex.test(cleanPhone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number.';
    }

    // 4. Password
    if (!regData.password) {
      newErrors.password = 'Password rune is required.';
    } else if (regData.password.length < 6) {
      newErrors.password = 'Secret rune / password must be at least 6 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ----------------------------------------------------------------------
  // Form Submission Handlers
  // ----------------------------------------------------------------------
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPassword) {
      triggerToast('Missing Runes', 'Please enter both Hero Name/Email and Secret Key.', '⚠️');
      return;
    }

    try {
      const user = login(loginIdentifier, loginPassword);
      triggerToast('Welcome Back!', `Hero ${user.heroName || user.username} has entered the realm.`, user.avatar || '🔮');
      setTimeout(() => navigate('/'), 800);
    } catch (err) {
      triggerToast('Authentication Failed', err.message, '❌');
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!validateRegisterForm()) {
      triggerToast('Validation Error', 'Please correct the highlighted fields before summoning your hero.', '⚠️');
      return;
    }

    const meta = CLASS_METADATA[regData.heroClass] || { icon: '📜', perk: 'Focus' };

    try {
      const user = register({
        username: regData.username,
        email: regData.email,
        phone: regData.phone,
        heroClass: regData.heroClass,
        avatar: meta.icon,
        perk: meta.perk,
        password: regData.password
      });

      triggerToast('Hero Summoned!', `Hail ${user.heroName}, the new ${user.heroClass}!`, meta.icon);
      setTimeout(() => navigate('/'), 1000);
    } catch (err) {
      if (err.message.includes('name')) {
        setErrors(prev => ({ ...prev, username: err.message }));
      } else if (err.message.includes('email')) {
        setErrors(prev => ({ ...prev, email: err.message }));
      }
      triggerToast('Summoning Failed', err.message, '❌');
    }
  };

  const handleGuestPlay = () => {
    loginAsGuest();
    triggerToast('Guest Session', 'Embarked as a Guest Adventurer. Your quests will save locally!', '⚡');
    setTimeout(() => navigate('/'), 800);
  };

  const currentClassMeta = CLASS_METADATA[regData.heroClass] || { icon: '🔮' };

  return (
    <div style={{ padding: '20px 0' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '24px' }}>
        <span className="page-badge">🔮 GATEWAY TO AETHER</span>
        <h2 className="page-title">THE HERO'S PORTAL</h2>
        <p className="page-description">Authenticate your adventurer identity or summon a new hero to embark on your quests.</p>
      </div>

      <div className="auth-wrapper">
        <div className="auth-card">
          {/* Crest */}
          <div className="auth-crest">
            <span className="auth-crest-icon">
              {activeTab === 'register' ? currentClassMeta.icon : '🔮'}
            </span>
            <h3 className="auth-crest-title">AETHER REALM PASS</h3>
            <p className="auth-crest-subtitle">React 18 + Redux Toolkit State Architecture</p>
          </div>

          {/* Tab Switchers */}
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
              onClick={() => setActiveTab('login')}
            >
              <span>⚔️</span> Enter Realm (Login)
            </button>
            <button
              type="button"
              className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => setActiveTab('register')}
            >
              <span>✨</span> Summon Hero (Sign Up)
            </button>
          </div>

          {/* TAB 1: LOGIN FORM */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="auth-form-panel active">
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label" htmlFor="login-username">Hero Name or Email Address</label>
                <input
                  type="text"
                  id="login-username"
                  className="form-control"
                  placeholder="e.g. ShadowCaster or hero@aether.realm"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label" htmlFor="login-password">Secret Rune / Password</label>
                <input
                  type="password"
                  id="login-password"
                  className="form-control"
                  placeholder="Enter your secret rune"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>

              <div className="auth-form-actions">
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  <span>🗝️</span> ENTER THE REALM
                </button>
              </div>

              <div className="auth-divider">
                <span>OR EMBARK ANONYMOUSLY</span>
              </div>

              <button
                type="button"
                className="btn-guest-play"
                onClick={handleGuestPlay}
              >
                <span>⚡</span> Continue as Guest Adventurer
              </button>
            </form>
          )}

          {/* TAB 2: REGISTER FORM WITH RIGOROUS REACT FORM HANDLING */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="auth-form-panel active" noValidate>
              {/* Username Field */}
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label className="form-label" htmlFor="reg-username">Hero Name / Adventurer Tag *</label>
                <input
                  type="text"
                  id="reg-username"
                  className={`form-control ${errors.username ? 'input-error' : ''}`}
                  placeholder="e.g. Elena the Wise"
                  value={regData.username}
                  onChange={(e) => handleRegisterChange('username', e.target.value)}
                  required
                />
                {errors.username && <span className="field-error-msg">{errors.username}</span>}
              </div>

              {/* Email Field with RFC regex validation */}
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label className="form-label" htmlFor="reg-email">Email Address *</label>
                <input
                  type="email"
                  id="reg-email"
                  className={`form-control ${errors.email ? 'input-error' : ''}`}
                  placeholder="e.g. elena@aether.realm"
                  value={regData.email}
                  onChange={(e) => handleRegisterChange('email', e.target.value)}
                  required
                />
                {errors.email && <span className="field-error-msg">{errors.email}</span>}
              </div>

              {/* Phone Field with 10-digit validation */}
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label className="form-label" htmlFor="reg-phone">Phone Number (10 Digits) *</label>
                <input
                  type="tel"
                  id="reg-phone"
                  className={`form-control ${errors.phone ? 'input-error' : ''}`}
                  placeholder="e.g. 9876543210"
                  value={regData.phone}
                  onChange={(e) => handleRegisterChange('phone', e.target.value)}
                  maxLength={15}
                  required
                />
                {errors.phone && <span className="field-error-msg">{errors.phone}</span>}
              </div>

              {/* Class Selection Grid */}
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label">Select Your Hero Class & Perk</label>
                <div className="class-picker-grid">
                  {Object.entries(CLASS_METADATA).map(([className, meta]) => (
                    <label
                      key={className}
                      className={`class-option-card ${regData.heroClass === className ? 'active' : ''}`}
                      onClick={() => handleRegisterChange('heroClass', className)}
                    >
                      <input
                        type="radio"
                        name="heroClass"
                        value={className}
                        checked={regData.heroClass === className}
                        onChange={() => {}}
                      />
                      <span className="class-card-icon">{meta.icon}</span>
                      <span className="class-card-name">{className}</span>
                      <span className="class-card-perk">{meta.perk}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Password Field */}
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label" htmlFor="reg-password">Secret Rune / Password (Min 6 Characters) *</label>
                <input
                  type="password"
                  id="reg-password"
                  className={`form-control ${errors.password ? 'input-error' : ''}`}
                  placeholder="Create a secure rune (at least 6 characters)"
                  value={regData.password}
                  onChange={(e) => handleRegisterChange('password', e.target.value)}
                  required
                />
                {errors.password && <span className="field-error-msg">{errors.password}</span>}
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <span>✨</span> SUMMON HERO & EMBARK
              </button>
            </form>
          )}

          {/* Active Session Status if already authenticated */}
          {isAuthenticated && currentUser && (
            <div className="auth-current-session">
              <span className="session-label">Current Active Hero Session:</span>
              <div className="session-hero-chip">
                <span className="session-avatar">{currentUser.avatar || '⚔️'}</span>
                <div className="session-info">
                  <span className="session-name">{currentUser.heroName || currentUser.username}</span>
                  <span className="session-class">
                    Class: {currentUser.heroClass} • Level {currentUser.level || 1} {currentUser.isGuest ? '(Guest)' : ''}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link to="/" className="btn-enter-world-chip">
                    <span>🏰</span> Enter World ➔
                  </Link>
                  <button type="button" onClick={logout} className="btn-logout-chip">
                    Sign Out ➔
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
