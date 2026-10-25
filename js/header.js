// ==========================================================================
// AETHER — HEADER & HUD COMPONENT (js/header.js)
// Shared fantasy HUD reading live progression and player profile from AetherStorage
// ==========================================================================

function renderHeader() {
    let headerContainer = document.getElementById("header-placeholder");
    if (!headerContainer) return;

    // Detect current page filename
    let path = window.location.pathname;
    let page = path.split("/").pop();
    if (!page || page === "") page = "index.html";

    // Defaults
    let subtitle = "Gamified Realm";
    let actionButton = `<a href="index.html" class="btn-return"><span>←</span> RETURN TO WORLD</a>`;

    // Fetch state from AetherStorage if available
    let levelNum = 1;
    let xpVal = 20;
    let coinsVal = 60;
    let completedQuests = 0;
    let totalQuests = 3;
    let heroAvatar = "👤";
    let heroName = "Guest Adventurer";
    let heroClass = "Scholar";
    let isGuest = true;

    if (window.AetherStorage) {
        const user = window.AetherStorage.getCurrentUser();
        const stats = window.AetherStorage.getPlayerStats(user.id);
        const quests = window.AetherStorage.getQuests(user.id);
        const taskStats = window.AetherStorage.getTaskStats(quests);

        levelNum = stats.level || 1;
        xpVal = stats.xp || 0;
        coinsVal = stats.coins || 0;
        completedQuests = taskStats.completed;
        totalQuests = taskStats.total;

        heroAvatar = user.avatar || "⚔️";
        heroName = user.heroName || user.username;
        heroClass = user.heroClass || "Adventurer";
        isGuest = !!user.isGuest;
    }

    let displayLevel = `LEVEL ${levelNum}`;
    let displayXp = `${xpVal} / 100`;
    let xpPercent = `${Math.min(100, Math.max(0, xpVal))}%`;
    let displayCoins = `🪙 ${coinsVal} COINS`;
    let displayToday = `TODAY ${completedQuests} / ${totalQuests}`;

    let isAuth = window.AetherStorage ? window.AetherStorage.isAuthenticated() : false;

    // If on login page and not yet authenticated, render a focused, grand gateway header
    if (page === "login.html" && !isAuth) {
        headerContainer.innerHTML = `
            <header class="aether-hud" style="justify-content: center; padding: 18px 24px;">
                <div class="hud-brand" style="justify-content: center; text-align: center;">
                    <span class="brand-icon" style="font-size: 2rem;">🔮</span>
                    <div>
                        <h1 class="brand-title" style="letter-spacing: 2px;">AETHER</h1>
                        <span class="brand-subtitle" style="color: var(--color-gold);">The Hero's Portal • Entry Gate</span>
                    </div>
                </div>
            </header>
        `;
        return;
    }

    if (page === "index.html") {
        subtitle = "World Map Realm";
        actionButton = `<span class="page-badge">WORLD MAP</span>`;
    } else if (page === "hub.html") {
        subtitle = "Central Citadel Command";
    } else if (page === "quests.html") {
        subtitle = "Active Bounty & Task Board";
    } else if (page === "study.html") {
        subtitle = "Arcane Focus Library";
    } else if (page === "planner.html") {
        subtitle = "Adventure Timeline & Smart Schedule";
    } else if (page === "shop.html") {
        subtitle = "Adventurer's Bazaar";
    } else if (page === "achievements.html") {
        subtitle = "Hall of Champions & Medals";
    } else if (page === "login.html") {
        subtitle = "Hero Gateway & Authentication";
        actionButton = `<a href="index.html" class="btn-return" style="border-color: var(--color-gold); color: var(--color-gold);"><span>🏰</span> ENTER REALM</a>`;
    }

    // Hero Profile Chip HTML
    let heroChipHtml = `
        <a href="login.html" class="hud-hero-chip" title="Click to view Hero Profile or switch account">
            <span class="hud-hero-avatar">${heroAvatar}</span>
            <div class="hud-hero-meta">
                <span class="hud-hero-name">${heroName}</span>
                <span class="hud-hero-class">${heroClass} ${isGuest ? '(Guest)' : ''}</span>
            </div>
        </a>
    `;

    // Generate HTML for the shared HUD with all compatible IDs
    headerContainer.innerHTML = `
        <header class="aether-hud">
            <div class="hud-brand">
                <span class="brand-icon">🔮</span>
                <div>
                    <h1 class="brand-title">AETHER</h1>
                    <span class="brand-subtitle">${subtitle}</span>
                </div>
            </div>

            <div class="hud-stats">
                <div class="stat-item">
                    <span class="stat-badge" id="hud-level">${displayLevel}</span>
                </div>

                <div class="stat-item">
                    <div class="xp-container">
                        <div class="xp-header">
                            <span>XP PROGRESS</span>
                            <span id="hud-xp-text">${displayXp}</span>
                        </div>
                        <div class="xp-bar-bg">
                            <div class="xp-bar-fill" id="hud-xp-bar" style="width: ${xpPercent};"></div>
                        </div>
                    </div>
                </div>

                <div class="stat-item">
                    <span class="coin-count" id="hud-coins">${displayCoins}</span>
                </div>

                <div class="stat-item">
                    <span class="today-count" id="hud-completed-count">${displayToday}</span>
                </div>
            </div>

            <div class="hud-actions">
                ${heroChipHtml}
                ${actionButton}
            </div>
        </header>
    `;

    // Make sure alternate IDs point to the elements if page scripts look for them
    let coinsEl = document.getElementById("hud-coins");
    if (coinsEl && !document.getElementById("hud-shop-coins")) {
        coinsEl.setAttribute("data-alias", "hud-shop-coins");
    }
}

// Automatically render when script loads
renderHeader();

// Reactive HUD updates when stats, quests, or user profiles change
window.addEventListener("aether-stats-changed", renderHeader);
window.addEventListener("aether-quests-changed", renderHeader);
window.addEventListener("aether-user-changed", renderHeader);
