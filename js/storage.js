// ==========================================================================
// AETHER — CENTRAL STORAGE & STATE MANAGEMENT (js/storage.js)
// Modular, immutable localStorage abstraction for Hero Authentication,
// Smart Quests (To-Do), Daily Planner, and RPG Progression.
// ==========================================================================

const AETHER_STORAGE_KEYS = {
    CURRENT_USER: "aether_current_user",
    USERS: "aether_users",
    QUESTS_PREFIX: "aether_quests_",
    PLANNER_PREFIX: "aether_planner_",
    STATS_PREFIX: "aether_stats_"
};

// Default Guest Hero profile
const DEFAULT_GUEST_USER = {
    id: "guest-hero",
    username: "Guest Adventurer",
    heroName: "Novice Traveler",
    heroClass: "Scholar",
    avatar: "📜",
    perk: "+10% XP on Study Sessions",
    level: 1,
    xp: 20,
    coins: 60,
    isGuest: true
};

// Starter quests for new players
const STARTER_QUESTS = [
    {
        id: "quest-starter-1",
        name: "Slay the Java Exception Handling Assignment",
        priority: "High",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // Tomorrow
        estimatedTime: "2 hours",
        completed: false,
        createdAt: Date.now() - 3600000
    },
    {
        id: "quest-starter-2",
        name: "Read Database Normalization Scrolls",
        priority: "Medium",
        dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16), // 2 days
        estimatedTime: "1.5 hours",
        completed: false,
        createdAt: Date.now() - 7200000
    },
    {
        id: "quest-starter-3",
        name: "Morning Meditation & Focus Ritual",
        priority: "Low",
        dueDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString().slice(0, 16), // Overdue for demonstration!
        estimatedTime: "30 mins",
        completed: false,
        createdAt: Date.now() - 10800000
    }
];

// Starter planner activities
const STARTER_ACTIVITIES = [
    {
        id: "plan-1",
        name: "Morning Routine & Focus Meditation",
        startTime: "08:00",
        endTime: "09:00",
        category: "Routine",
        completed: true
    },
    {
        id: "plan-2",
        name: "Java Assignment Coding Sprint",
        startTime: "09:30",
        endTime: "11:30",
        category: "Quest",
        completed: false
    },
    {
        id: "plan-3",
        name: "Arcane Library Study & Notes",
        startTime: "13:00",
        endTime: "14:30",
        category: "Study",
        completed: false
    },
    {
        id: "plan-4",
        name: "Guild Free Time & Rest",
        startTime: "16:00",
        endTime: "17:30",
        category: "Free Time",
        completed: false
    }
];

// ==========================================================================
// AETHER STORAGE API
// ==========================================================================
const AetherStorage = {
    // ----------------------------------------------------------------------
    // User / Authentication Operations
    // ----------------------------------------------------------------------
    getAuthenticatedUser() {
        try {
            const raw = localStorage.getItem(AETHER_STORAGE_KEYS.CURRENT_USER);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            return null;
        }
    },

    isAuthenticated() {
        return Boolean(this.getAuthenticatedUser());
    },

    getCurrentUser() {
        return this.getAuthenticatedUser() || DEFAULT_GUEST_USER;
    },

    enforceAuth() {
        try {
            const path = (window.location.pathname || "").toLowerCase();
            const href = (window.location.href || "").toLowerCase();
            const isLoginPage = path.endsWith("login.html") || href.includes("login.html");

            if (!this.isAuthenticated() && !isLoginPage) {
                // First-time or unauthenticated visitor: force redirection to Login Portal
                window.location.href = "login.html";
            }
        } catch (e) {
            console.error("Auth enforcement check error:", e);
        }
    },

    setCurrentUser(user) {
        try {
            localStorage.setItem(AETHER_STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
            // Trigger storage event for cross-tab sync if needed
            window.dispatchEvent(new Event("aether-user-changed"));
        } catch (e) {
            console.error("Failed to write current user to localStorage:", e);
        }
    },

    logoutUser() {
        try {
            localStorage.removeItem(AETHER_STORAGE_KEYS.CURRENT_USER);
            window.dispatchEvent(new Event("aether-user-changed"));
            window.location.href = "login.html";
        } catch (e) {
            console.error("Failed to logout user:", e);
            window.location.href = "login.html";
        }
    },

    getUsers() {
        try {
            const raw = localStorage.getItem(AETHER_STORAGE_KEYS.USERS);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    },

    registerUser(userData) {
        const users = this.getUsers();
        // Check duplicate username
        const nameExists = users.find(u => u.username && u.username.toLowerCase() === userData.username.toLowerCase());
        if (nameExists) {
            throw new Error("A Hero with this name already exists in the realm!");
        }

        // Check duplicate email
        if (userData.email) {
            const emailExists = users.find(u => u.email && u.email.toLowerCase() === userData.email.toLowerCase());
            if (emailExists) {
                throw new Error("This email address is already bound to another hero!");
            }
        }

        const newUser = {
            id: "hero-" + Date.now(),
            username: userData.username,
            email: userData.email || "",
            phone: userData.phone || "",
            password: userData.password, // Client-side demo hash/storage
            heroName: userData.heroName || userData.username,
            heroClass: userData.heroClass || "Warrior",
            avatar: userData.avatar || "⚔️",
            perk: userData.perk || "Balanced Might",
            level: 1,
            xp: 0,
            coins: 50,
            isGuest: false,
            createdAt: Date.now()
        };

        const updatedUsers = [...users, newUser];
        localStorage.setItem(AETHER_STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
        this.setCurrentUser(newUser);

        // Seed initial quests & planner for the new hero
        this.saveQuests(newUser.id, STARTER_QUESTS);
        this.savePlanner(newUser.id, STARTER_ACTIVITIES);

        return newUser;
    },

    loginUser(identifier, password) {
        const users = this.getUsers();
        const cleanId = (identifier || "").trim().toLowerCase();
        const user = users.find(u => {
            const matchName = u.username && u.username.toLowerCase() === cleanId;
            const matchEmail = u.email && u.email.toLowerCase() === cleanId;
            return (matchName || matchEmail) && u.password === password;
        });
        if (!user) {
            throw new Error("Invalid Hero name / email or secret key! Please check your credentials.");
        }
        this.setCurrentUser(user);
        return user;
    },

    loginAsGuest() {
        this.setCurrentUser(DEFAULT_GUEST_USER);
        if (!this.getQuests(DEFAULT_GUEST_USER.id).length) {
            this.saveQuests(DEFAULT_GUEST_USER.id, STARTER_QUESTS);
        }
        if (!this.getPlanner(DEFAULT_GUEST_USER.id).length) {
            this.savePlanner(DEFAULT_GUEST_USER.id, STARTER_ACTIVITIES);
        }
        return DEFAULT_GUEST_USER;
    },

    // ----------------------------------------------------------------------
    // Player Stats & Progression (Level, XP, Coins)
    // ----------------------------------------------------------------------
    getPlayerStats(userId) {
        const user = this.getCurrentUser();
        const key = AETHER_STORAGE_KEYS.STATS_PREFIX + (userId || user.id);
        try {
            const raw = localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
            return {
                level: user.level || 1,
                xp: user.xp || 0,
                coins: user.coins || 50
            };
        } catch (e) {
            return { level: 1, xp: 0, coins: 50 };
        }
    },

    savePlayerStats(userId, stats) {
        const key = AETHER_STORAGE_KEYS.STATS_PREFIX + (userId || this.getCurrentUser().id);
        localStorage.setItem(key, JSON.stringify(stats));

        // Also update current user record if matching
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            currentUser.level = stats.level;
            currentUser.xp = stats.xp;
            currentUser.coins = stats.coins;
            localStorage.setItem(AETHER_STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
        }

        window.dispatchEvent(new CustomEvent("aether-stats-changed", { detail: stats }));
    },

    addRewards(userId, gainedXp, gainedCoins) {
        const stats = this.getPlayerStats(userId);
        let xp = stats.xp + gainedXp;
        let coins = stats.coins + gainedCoins;
        let level = stats.level;
        let leveledUp = false;

        while (xp >= 100) {
            xp -= 100;
            level += 1;
            coins += 50; // Level-up bonus
            leveledUp = true;
        }

        const newStats = { level, xp, coins };
        this.savePlayerStats(userId, newStats);
        return { ...newStats, leveledUp };
    },

    // ----------------------------------------------------------------------
    // Quests / Tasks Management (Immutable operations)
    // ----------------------------------------------------------------------
    getQuests(userId) {
        const uid = userId || this.getCurrentUser().id;
        const key = AETHER_STORAGE_KEYS.QUESTS_PREFIX + uid;
        try {
            const raw = localStorage.getItem(key);
            if (!raw) {
                // If brand new, seed starter quests
                this.saveQuests(uid, STARTER_QUESTS);
                return STARTER_QUESTS;
            }
            return JSON.parse(raw);
        } catch (e) {
            console.error("Failed to load quests:", e);
            return STARTER_QUESTS;
        }
    },

    saveQuests(userId, quests) {
        const uid = userId || this.getCurrentUser().id;
        const key = AETHER_STORAGE_KEYS.QUESTS_PREFIX + uid;
        localStorage.setItem(key, JSON.stringify(quests));
        window.dispatchEvent(new CustomEvent("aether-quests-changed", { detail: quests }));
    },

    addTask(taskData) {
        const uid = this.getCurrentUser().id;
        const currentQuests = this.getQuests(uid);

        const newTask = {
            id: "quest-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
            name: taskData.name.trim(),
            priority: taskData.priority || "Medium",
            dueDate: taskData.dueDate || "",
            estimatedTime: taskData.estimatedTime || "1 hour",
            completed: false,
            createdAt: Date.now()
        };

        // Immutable add (prepend so newest is first)
        const updated = [newTask, ...currentQuests];
        this.saveQuests(uid, updated);
        return { task: newTask, allTasks: updated };
    },

    updateTask(taskId, updates) {
        const uid = this.getCurrentUser().id;
        const currentQuests = this.getQuests(uid);

        // Immutable map update
        const updated = currentQuests.map(t => {
            if (t.id === taskId) {
                return { ...t, ...updates, updatedAt: Date.now() };
            }
            return t;
        });

        this.saveQuests(uid, updated);
        return updated;
    },

    deleteTask(taskId) {
        const uid = this.getCurrentUser().id;
        const currentQuests = this.getQuests(uid);

        // Immutable filter delete
        const updated = currentQuests.filter(t => t.id !== taskId);
        this.saveQuests(uid, updated);
        return updated;
    },

    toggleTask(taskId) {
        const uid = this.getCurrentUser().id;
        const currentQuests = this.getQuests(uid);
        let toggledTask = null;

        const updated = currentQuests.map(t => {
            if (t.id === taskId) {
                const nowCompleted = !t.completed;
                toggledTask = { ...t, completed: nowCompleted };
                return toggledTask;
            }
            return t;
        });

        this.saveQuests(uid, updated);

        // Award rewards if task was just marked completed
        let rewardResult = null;
        if (toggledTask && toggledTask.completed) {
            let xpGain = 20;
            let coinGain = 10;
            if (toggledTask.priority === "High") {
                xpGain = 35;
                coinGain = 20;
            } else if (toggledTask.priority === "Low") {
                xpGain = 10;
                coinGain = 5;
            }
            rewardResult = this.addRewards(uid, xpGain, coinGain);
        }

        return { allTasks: updated, toggledTask, rewardResult };
    },

    markAllTasksDone() {
        const uid = this.getCurrentUser().id;
        const currentQuests = this.getQuests(uid);
        let completedCount = 0;

        const updated = currentQuests.map(t => {
            if (!t.completed) completedCount++;
            return { ...t, completed: true };
        });

        this.saveQuests(uid, updated);
        if (completedCount > 0) {
            this.addRewards(uid, completedCount * 15, completedCount * 10);
        }
        return updated;
    },

    clearCompletedTasks() {
        const uid = this.getCurrentUser().id;
        const currentQuests = this.getQuests(uid);
        const updated = currentQuests.filter(t => !t.completed);
        this.saveQuests(uid, updated);
        return updated;
    },

    // ----------------------------------------------------------------------
    // Derived State Computations (Filter, Sort, Overdue, Stats)
    // ----------------------------------------------------------------------
    isOverdue(dueDate) {
        if (!dueDate) return false;
        const dueTime = new Date(dueDate).getTime();
        if (isNaN(dueTime)) return false;
        return dueTime < Date.now();
    },

    getTaskStats(tasks) {
        const list = tasks || this.getQuests();
        const total = list.length;
        let completed = 0;
        let overdue = 0;

        list.forEach(t => {
            if (t.completed) {
                completed++;
            } else if (this.isOverdue(t.dueDate)) {
                overdue++;
            }
        });

        const pending = total - completed;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
            total,
            completed,
            pending,
            overdue,
            percent
        };
    },

    computeVisibleTasks(tasks, { filterTab = "all", searchQuery = "", sortBy = "due-date" } = {}) {
        let result = [...tasks];

        // 1. Filter Tab (All / Active / Completed)
        if (filterTab === "active") {
            result = result.filter(t => !t.completed);
        } else if (filterTab === "completed") {
            result = result.filter(t => t.completed);
        }

        // 2. Search Query (Title or Estimated time / notes)
        if (searchQuery && searchQuery.trim() !== "") {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(t => 
                t.name.toLowerCase().includes(query) ||
                (t.priority && t.priority.toLowerCase().includes(query)) ||
                (t.estimatedTime && t.estimatedTime.toLowerCase().includes(query))
            );
        }

        // 3. Sorting
        const priorityWeight = { "High": 3, "Medium": 2, "Low": 1, "Normal": 2 };

        result.sort((a, b) => {
            if (sortBy === "priority") {
                const pA = priorityWeight[a.priority] || 1;
                const pB = priorityWeight[b.priority] || 1;
                return pB - pA; // High to Low
            } else if (sortBy === "created-newest") {
                return (b.createdAt || 0) - (a.createdAt || 0);
            } else if (sortBy === "created-oldest") {
                return (a.createdAt || 0) - (b.createdAt || 0);
            } else {
                // Default: Due Date (earliest first, blank dates at the end)
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
            }
        });

        return result;
    },

    // ----------------------------------------------------------------------
    // Daily Planner Operations
    // ----------------------------------------------------------------------
    getPlanner(userId) {
        const uid = userId || this.getCurrentUser().id;
        const key = AETHER_STORAGE_KEYS.PLANNER_PREFIX + uid;
        try {
            const raw = localStorage.getItem(key);
            if (!raw) {
                this.savePlanner(uid, STARTER_ACTIVITIES);
                return STARTER_ACTIVITIES;
            }
            return JSON.parse(raw);
        } catch (e) {
            return STARTER_ACTIVITIES;
        }
    },

    savePlanner(userId, activities) {
        const uid = userId || this.getCurrentUser().id;
        const key = AETHER_STORAGE_KEYS.PLANNER_PREFIX + uid;
        localStorage.setItem(key, JSON.stringify(activities));
        window.dispatchEvent(new CustomEvent("aether-planner-changed", { detail: activities }));
    },

    addActivity(activityData) {
        const uid = this.getCurrentUser().id;
        const current = this.getPlanner(uid);

        const newAct = {
            id: "plan-" + Date.now(),
            name: activityData.name.trim(),
            startTime: activityData.startTime,
            endTime: activityData.endTime,
            category: activityData.category || "Study",
            completed: false,
            createdAt: Date.now()
        };

        const updated = [...current, newAct].sort((a, b) => a.startTime.localeCompare(b.startTime));
        this.savePlanner(uid, updated);
        return updated;
    },

    updateActivity(actId, updates) {
        const uid = this.getCurrentUser().id;
        const current = this.getPlanner(uid);

        const updated = current.map(a => (a.id === actId ? { ...a, ...updates } : a))
                               .sort((a, b) => a.startTime.localeCompare(b.startTime));

        this.savePlanner(uid, updated);
        return updated;
    },

    deleteActivity(actId) {
        const uid = this.getCurrentUser().id;
        const current = this.getPlanner(uid);
        const updated = current.filter(a => a.id !== actId);
        this.savePlanner(uid, updated);
        return updated;
    },

    toggleActivity(actId) {
        const uid = this.getCurrentUser().id;
        const current = this.getPlanner(uid);
        const updated = current.map(a => (a.id === actId ? { ...a, completed: !a.completed } : a));
        this.savePlanner(uid, updated);
        return updated;
    }
};

// Make available globally on window
window.AetherStorage = AetherStorage;

// Automatically enforce that visitors authenticate at login.html first
AetherStorage.enforceAuth();
