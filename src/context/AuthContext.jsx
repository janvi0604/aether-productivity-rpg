import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  CURRENT_USER: 'aether_current_user',
  USERS: 'aether_users'
};

const DEFAULT_GUEST_USER = {
  id: 'guest-hero',
  username: 'Guest Adventurer',
  email: 'guest@aether.realm',
  phone: '0000000000',
  heroName: 'Novice Traveler',
  heroClass: 'Scholar',
  avatar: '📜',
  perk: '+10% XP on Study Sessions',
  level: 1,
  xp: 20,
  coins: 60,
  isGuest: true
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const isAuthenticated = Boolean(currentUser);

  // Sync to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  const getUsers = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USERS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  };

  const login = (identifier, password) => {
    const users = getUsers();
    const cleanId = (identifier || '').trim().toLowerCase();
    const user = users.find(u => {
      const matchName = u.username && u.username.toLowerCase() === cleanId;
      const matchEmail = u.email && u.email.toLowerCase() === cleanId;
      return (matchName || matchEmail) && u.password === password;
    });

    if (!user) {
      throw new Error('Invalid Hero name / email or secret rune!');
    }

    setCurrentUser(user);
    return user;
  };

  const register = (userData) => {
    const users = getUsers();
    const cleanName = (userData.username || '').trim();
    const cleanEmail = (userData.email || '').trim().toLowerCase();

    // Check duplicate username
    const nameExists = users.find(u => u.username && u.username.toLowerCase() === cleanName.toLowerCase());
    if (nameExists) {
      throw new Error('A Hero with this name already exists in the realm!');
    }

    // Check duplicate email
    if (cleanEmail) {
      const emailExists = users.find(u => u.email && u.email.toLowerCase() === cleanEmail);
      if (emailExists) {
        throw new Error('This email address is already bound to another hero!');
      }
    }

    const newUser = {
      id: 'hero-' + Date.now(),
      username: cleanName,
      email: cleanEmail,
      phone: (userData.phone || '').trim(),
      password: userData.password,
      heroName: cleanName,
      heroClass: userData.heroClass || 'Warrior',
      avatar: userData.avatar || '⚔️',
      perk: userData.perk || 'Balanced Might',
      level: 1,
      xp: 0,
      coins: 50,
      isGuest: false,
      createdAt: Date.now()
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
    setCurrentUser(newUser);
    return newUser;
  };

  const loginAsGuest = () => {
    setCurrentUser(DEFAULT_GUEST_USER);
    return DEFAULT_GUEST_USER;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateProfileStats = (stats) => {
    if (!currentUser) return;
    const updated = {
      ...currentUser,
      level: stats.level !== undefined ? stats.level : currentUser.level,
      xp: stats.xp !== undefined ? stats.xp : currentUser.xp,
      coins: stats.coins !== undefined ? stats.coins : currentUser.coins
    };
    setCurrentUser(updated);

    // Also update in registered users list if not guest
    if (!currentUser.isGuest) {
      const users = getUsers();
      const updatedList = users.map(u => u.id === currentUser.id ? updated : u);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedList));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        login,
        register,
        loginAsGuest,
        logout,
        updateProfileStats
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
