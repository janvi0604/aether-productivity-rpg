// ==========================================================================
// AETHER — NAVIGATION BAR COMPONENT (js/navbar.js)
// Simple, beginner-friendly Vanilla JS to render the Realm Navigation Bar
// ==========================================================================

function renderNavbar() {
    let navContainer = document.getElementById("navbar-placeholder");
    if (!navContainer) return;

    // Detect current page filename to set active link
    let path = window.location.pathname;
    let currentPage = path.split("/").pop();
    if (!currentPage || currentPage === "") currentPage = "index.html";

    // Hide navbar on login.html
    if (currentPage === "login.html") {
        navContainer.innerHTML = "";
        return;
    }

    let links = [
        { file: "index.html", title: "World Map", icon: "🗺️" },
        { file: "hub.html", title: "Aether Hub", icon: "🏰" },
        { file: "quests.html", title: "Quest Hall", icon: "⚔️" },
        { file: "study.html", title: "Study Sanctuary", icon: "📚" },
        { file: "planner.html", title: "Daily Planner", icon: "📅" },
        { file: "shop.html", title: "Reward Shop", icon: "🛒" },
        { file: "achievements.html", title: "Achievements", icon: "🏆" }
    ];

    let listItemsHtml = "";
    for (let i = 0; i < links.length; i++) {
        let item = links[i];
        let isActive = (currentPage === item.file) ? "active" : "";

        listItemsHtml += `
            <li class="nav-item">
                <a href="${item.file}" class="nav-link ${isActive}">
                    <span class="nav-icon">${item.icon}</span>
                    <span class="nav-text">${item.title}</span>
                </a>
            </li>
        `;
    }

    navContainer.innerHTML = `
        <nav class="aether-nav">
            <div class="nav-container">
                <ul class="nav-links">
                    ${listItemsHtml}
                </ul>
            </div>
        </nav>
    `;
}

// Automatically render when script loads
renderNavbar();

// Re-render navbar when user profile changes
window.addEventListener("aether-user-changed", renderNavbar);
