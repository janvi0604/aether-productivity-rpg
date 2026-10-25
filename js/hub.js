// ==========================================================================
// AETHER — HUB DASHBOARD SCRIPT (js/hub.js)
// Dynamically powers fortress command stats, active quest previews, and hero rank
// ==========================================================================

document.addEventListener("DOMContentLoaded", function () {
    if (!window.AetherStorage) return;

    function renderHubDashboard() {
        const user = window.AetherStorage.getCurrentUser();
        const stats = window.AetherStorage.getPlayerStats(user.id);
        const quests = window.AetherStorage.getQuests(user.id);
        const taskStats = window.AetherStorage.getTaskStats(quests);

        // 1. Today's Progress Card
        const progressNumber = document.querySelector(".progress-big-number");
        const progressHeaderChip = document.querySelector(".hub-card:nth-child(1) .priority-chip");
        const progressInfoH4 = document.querySelector(".progress-info h4");
        const progressInfoP = document.querySelector(".progress-info p");
        const progressFill = document.querySelector(".progress-info .xp-bar-fill");

        if (progressNumber) progressNumber.textContent = `${taskStats.percent}%`;
        if (progressHeaderChip) progressHeaderChip.textContent = `${taskStats.percent}% Achieved`;
        if (progressInfoH4) progressInfoH4.textContent = `${taskStats.completed} / ${taskStats.total} Quests Complete`;
        if (progressInfoP) {
            if (taskStats.pending === 0 && taskStats.total > 0) {
                progressInfoP.textContent = "All daily quests cleared! You have triumphed over procrastination today!";
            } else {
                progressInfoP.textContent = `${taskStats.pending} quest${taskStats.pending === 1 ? '' : 's'} remaining to complete your daily adventuring mandate!`;
            }
        }
        if (progressFill) progressFill.style.width = `${taskStats.percent}%`;

        // 2. Adventurer Stats Card
        const rankBadge = document.querySelector(".hub-card:nth-child(2) .stat-badge");
        if (rankBadge) {
            rankBadge.textContent = `Rank: Master ${user.heroClass || "Adventurer"}`;
        }

        const statRows = document.querySelectorAll(".player-stats-content .player-stat-row .stat-value");
        if (statRows.length >= 3) {
            statRows[0].textContent = `LEVEL ${stats.level}`;
            statRows[1].textContent = `${stats.xp} / 100 XP`;
            statRows[2].textContent = `${stats.coins} COINS`;
        }

        // 3. Upcoming Tasks List
        const taskListEl = document.querySelector(".hub-task-list");
        if (taskListEl) {
            const activeQuests = quests.filter(q => !q.completed);
            if (activeQuests.length === 0) {
                taskListEl.innerHTML = `
                    <li class="hub-task-item" style="justify-content: center; color: var(--text-secondary); padding: 18px;">
                        ✨ All quests completed! Accept new bounties in the Quest Hall.
                    </li>
                `;
            } else {
                // Show top 3 active quests
                const top3 = activeQuests.slice(0, 3);
                taskListEl.innerHTML = top3.map(q => {
                    const isOverdue = window.AetherStorage.isOverdue(q.dueDate);
                    const priorityClass = q.priority === "High" ? "priority-high" : (q.priority === "Medium" ? "priority-medium" : "priority-normal");
                    return `
                        <li class="hub-task-item">
                            <span class="hub-task-name">
                                <span>${q.priority === 'High' ? '⚔️' : '📜'}</span> 
                                ${q.name}
                                ${isOverdue ? '<span class="badge-overdue-inline" style="color: var(--color-red); font-size: 0.72rem; margin-left: 6px; font-weight: bold;">⚠️ OVERDUE</span>' : ''}
                            </span>
                            <span class="priority-chip ${priorityClass}">${q.priority}</span>
                        </li>
                    `;
                }).join("");
            }
        }
    }

    renderHubDashboard();
    window.addEventListener("aether-quests-changed", renderHubDashboard);
    window.addEventListener("aether-stats-changed", renderHubDashboard);
    window.addEventListener("aether-user-changed", renderHubDashboard);
});
