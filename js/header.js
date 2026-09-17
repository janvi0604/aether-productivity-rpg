// ==========================================================================
// AETHER — HEADER & HUD COMPONENT (js/header.js)
// Simple, beginner-friendly Vanilla JS to render the shared Aether HUD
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
    let initialLevel = "LEVEL 4";
    let initialXp = "80 / 100";
    let initialXpWidth = "80%";
    let initialCoins = "🪙 240 COINS";
    let initialToday = "TODAY 4 / 5";

    if (page === "index.html") {
        subtitle = "World Map Realm";
        actionButton = `<span class="page-badge">WORLD MAP</span>`;
    } else if (page === "hub.html") {
        subtitle = "Central Citadel Command";
    } else if (page === "quests.html") {
        subtitle = "Active Bounty & Task Board";
        initialLevel = "LEVEL 1";
        initialXp = "0 / 100";
        initialXpWidth = "0%";
        initialCoins = "🪙 50 COINS";
        initialToday = "TODAY 0 / 3";
    } else if (page === "study.html") {
        subtitle = "Arcane Focus Library";
        initialLevel = "LEVEL 1";
        initialXp = "0 / 100";
        initialXpWidth = "0%";
        initialCoins = "🪙 50 COINS";
        initialToday = "SESSIONS: 0 / 3";
    } else if (page === "planner.html") {
        subtitle = "Adventure Timeline & Smart Schedule";
        initialToday = "PLAN: 6 EVENTS";
    } else if (page === "shop.html") {
        subtitle = "Adventurer's Bazaar";
        initialToday = "UNLOCKED: 0";
    } else if (page === "achievements.html") {
        subtitle = "Hall of Champions & Medals";
        initialToday = "UNLOCKED: 4 / 8";
    }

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
                    <span class="stat-badge" id="hud-level">${initialLevel}</span>
                </div>

                <div class="stat-item">
                    <div class="xp-container">
                        <div class="xp-header">
                            <span>XP PROGRESS</span>
                            <span id="hud-xp-text">${initialXp}</span>
                        </div>
                        <div class="xp-bar-bg">
                            <div class="xp-bar-fill" id="hud-xp-bar" style="width: ${initialXpWidth};"></div>
                        </div>
                    </div>
                </div>

                <div class="stat-item">
                    <span class="coin-count" id="hud-coins">${initialCoins}</span>
                </div>

                <div class="stat-item">
                    <span class="today-count" id="hud-completed-count">${initialToday}</span>
                </div>
            </div>

            <div class="hud-actions">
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
