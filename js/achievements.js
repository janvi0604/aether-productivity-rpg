// ==========================================================================
// AETHER — HALL OF ACHIEVEMENTS JAVASCRIPT (js/achievements.js)
// Simple, beginner-friendly Vanilla JS for unlocking & tracking achievements
// ==========================================================================

// Array of achievement objects
let achievements = [
    {
        id: 1,
        title: "FIRST QUEST",
        icon: "🏆",
        desc: "Complete your very first task in the Quest Hall.",
        unlocked: true,
        progress: "1 / 1"
    },
    {
        id: 2,
        title: "PRODUCTIVITY STREAK",
        icon: "🔥",
        desc: "Complete 5 quests to build unstoppable momentum.",
        unlocked: true,
        progress: "5 / 5"
    },
    {
        id: 3,
        title: "LEVEL UP",
        icon: "⭐",
        desc: "Accumulate 100 XP and reach Level 2.",
        unlocked: true,
        progress: "Level 4 Achieved"
    },
    {
        id: 4,
        title: "QUEST MASTER",
        icon: "⚔️",
        desc: "Conquer 10 difficult quests across the realm.",
        unlocked: false,
        progress: "4 / 10"
    },
    {
        id: 5,
        title: "SCHOLAR'S FOCUS",
        icon: "📚",
        desc: "Complete 3 revision sessions in the Study Sanctuary.",
        unlocked: true,
        progress: "3 / 3"
    },
    {
        id: 6,
        title: "TREASURE HUNTER",
        icon: "🪙",
        desc: "Amass a grand fortune of 100 or more gold coins.",
        unlocked: true,
        progress: "240 / 100 Coins"
    },
    {
        id: 7,
        title: "TREAT YOURSELF",
        icon: "🛒",
        desc: "Spend your hard-earned coins on a shop reward.",
        unlocked: false,
        progress: "0 / 1 Purchased"
    },
    {
        id: 8,
        title: "MASTER STRATEGIST",
        icon: "📅",
        desc: "Log 6 scheduled events into your daily adventure timeline.",
        unlocked: false,
        progress: "4 / 6 Scheduled"
    }
];

// DOM references
let grid = document.getElementById("achievements-grid");
let hudAchievementCount = document.getElementById("hud-achievement-count") || document.getElementById("hud-completed-count");
let btnUnlockAll = document.getElementById("btn-unlock-all");
let btnReset = document.getElementById("btn-reset-achievements");

// Show toast notification
function showToast(title, message, icon) {
    let toast = document.getElementById("toast");
    let toastTitle = document.getElementById("toast-title");
    let toastDesc = document.getElementById("toast-desc");

    if (!toast) return;

    toastTitle.textContent = title;
    toastDesc.textContent = message;

    let iconSpan = toast.querySelector(".toast-icon");
    if (iconSpan && icon) {
        iconSpan.textContent = icon;
    }

    toast.classList.add("show");

    setTimeout(function() {
        toast.classList.remove("show");
    }, 3500);
}

// Display all achievements
function displayAchievements() {
    grid.innerHTML = "";

    let unlockedCount = 0;

    for (let i = 0; i < achievements.length; i++) {
        let item = achievements[i];

        if (item.unlocked) {
            unlockedCount++;
        }

        let card = document.createElement("div");
        card.className = "achievement-card";

        // Conditional styling based on locked / unlocked status
        if (item.unlocked) {
            card.classList.add("unlocked");
        } else {
            card.classList.add("locked");
        }

        // Allow clicking the card to toggle unlock status
        card.onclick = function() {
            toggleAchievement(i);
        };

        let badgeHtml = item.unlocked ? 
            `<span class="achievement-badge badge-unlocked">✓ UNLOCKED</span>` : 
            `<span class="achievement-badge badge-locked">🔒 LOCKED</span>`;

        let progressPercent = item.unlocked ? 100 : 40;

        card.innerHTML = `
            <div class="achievement-icon">${item.icon}</div>
            <div class="achievement-content">
                ${badgeHtml}
                <h4 class="achievement-title">${item.title}</h4>
                <p class="achievement-desc">${item.desc}</p>
                <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-secondary); margin-top: 6px;">
                    <span>Progress</span>
                    <span>${item.progress}</span>
                </div>
                <div class="achievement-progress-bar">
                    <div class="achievement-progress-fill" style="width: ${progressPercent}%;"></div>
                </div>
            </div>
        `;

        grid.appendChild(card);
    }

    if (hudAchievementCount) {
        hudAchievementCount.textContent = "UNLOCKED: " + unlockedCount + " / " + achievements.length;
    }
}

// Toggle an achievement's unlocked state
function toggleAchievement(index) {
    achievements[index].unlocked = !achievements[index].unlocked;

    if (achievements[index].unlocked) {
        showToast("🏆 ACHIEVEMENT UNLOCKED!", achievements[index].title + " is now shining in your trophy hall!", achievements[index].icon);
    } else {
        showToast("Achievement Locked", achievements[index].title + " has been locked.", "🔒");
    }

    displayAchievements();
}

// Unlock all achievements button handler
btnUnlockAll.addEventListener("click", function() {
    for (let i = 0; i < achievements.length; i++) {
        achievements[i].unlocked = true;
    }
    showToast("Grand Champion!", "All trophies have been unlocked!", "👑");
    displayAchievements();
});

// Reset achievements button handler
btnReset.addEventListener("click", function() {
    achievements[0].unlocked = true;
    achievements[1].unlocked = true;
    achievements[2].unlocked = true;
    achievements[3].unlocked = false;
    achievements[4].unlocked = true;
    achievements[5].unlocked = true;
    achievements[6].unlocked = false;
    achievements[7].unlocked = false;

    showToast("Trophies Reset", "Restored default achievement states.", "↺");
    displayAchievements();
});

// Initial display on page load
displayAchievements();
