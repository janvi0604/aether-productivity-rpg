// ==========================================================================
// AETHER — DAILY PLANNER JAVASCRIPT (js/planner.js)
// LocalStorage-persisted daily timeline with Smart Planner algorithm
// that dynamically weaves active Quest Hall bounties into optimal focus slots.
// ==========================================================================

// Reference DOM elements
const activityForm = document.getElementById("activity-form");
const timelineList = document.getElementById("timeline-list");
const btnSmartGenerate = document.getElementById("btn-smart-generate");
const hudPlanCount = document.getElementById("hud-completed-count") || document.getElementById("hud-plan-count");

// Show toast notification
function showToast(title, message, icon) {
    const toast = document.getElementById("toast");
    const toastTitle = document.getElementById("toast-title");
    const toastDesc = document.getElementById("toast-desc");

    if (!toast) return;

    toastTitle.textContent = title;
    toastDesc.textContent = message;

    const iconSpan = toast.querySelector(".toast-icon");
    if (iconSpan && icon) {
        iconSpan.textContent = icon;
    }

    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 3500);
}

// Return category icon and styling
function getCategoryMeta(category) {
    switch (category) {
        case "Study":
            return { icon: "📚", color: "var(--color-cyan)" };
        case "Quest":
            return { icon: "⚔️", color: "var(--color-orange)" };
        case "Project":
            return { icon: "💻", color: "var(--color-purple)" };
        case "Break":
            return { icon: "☕", color: "var(--color-gold)" };
        case "Routine":
            return { icon: "☀️", color: "var(--color-gold)" };
        default:
            return { icon: "🌿", color: "var(--color-green)" };
    }
}

// Render vertical timeline on screen
function displayTimeline() {
    if (!window.AetherStorage || !timelineList) return;

    const dailyActivities = window.AetherStorage.getPlanner();

    timelineList.innerHTML = "";

    if (dailyActivities.length === 0) {
        timelineList.innerHTML = `
            <div style="text-align: center; color: var(--text-secondary); padding: 40px; background: var(--bg-card); border-radius: var(--radius-md); border: 1px dashed var(--border-subtle);">
                <span style="font-size: 2.2rem; display: block; margin-bottom: 8px;">⏳</span>
                <h4 style="font-family: var(--font-heading); color: var(--text-primary); margin-bottom: 6px;">Timeline Uncharted</h4>
                <p>No activities scheduled for today. Log an activity above or click <strong>Generate Smart Plan</strong>!</p>
            </div>
        `;
        if (hudPlanCount) hudPlanCount.textContent = "PLAN: 0 EVENTS";
        return;
    }

    dailyActivities.forEach(act => {
        const meta = getCategoryMeta(act.category);
        const item = document.createElement("div");
        item.className = "timeline-item" + (act.completed ? " timeline-completed" : "");

        item.innerHTML = `
            <div class="timeline-time">${act.startTime}</div>
            <div class="timeline-node" style="border-color: ${meta.color}; box-shadow: 0 0 10px ${meta.color};"></div>
            <div class="timeline-card" style="display: flex; align-items: center; justify-content: space-between; gap: 12px;">
                <div style="display: flex; align-items: center; gap: 12px; flex: 1;">
                    <input type="checkbox" 
                           class="quest-custom-checkbox" 
                           ${act.completed ? "checked" : ""} 
                           onchange="handleToggleActivity('${act.id}')"
                           title="Check off completed activity"
                           style="width: 20px; height: 20px; flex-shrink: 0;">
                    <div>
                        <h4 class="timeline-activity-title" style="${act.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
                            <span>${meta.icon}</span> ${escapeHtml(act.name)}
                        </h4>
                        <span class="timeline-activity-category">
                            ${act.startTime} - ${act.endTime} • <span style="color: ${meta.color}; font-weight: 600;">${act.category}</span>
                            ${act.completed ? ' • <span style="color: var(--color-green); font-weight: 600;">✓ Done</span>' : ''}
                        </span>
                    </div>
                </div>
                <button type="button" class="btn-delete" onclick="handleDeleteActivity('${act.id}')" title="Delete event">✕</button>
            </div>
        `;

        timelineList.appendChild(item);
    });

    const completedCount = dailyActivities.filter(a => a.completed).length;
    if (hudPlanCount) {
        hudPlanCount.textContent = `PLAN: ${completedCount} / ${dailyActivities.length} DONE`;
    }
}

// Simple HTML escaping
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Add an activity from form
function addActivity(event) {
    event.preventDefault();

    const nameInput = document.getElementById("act-name");
    const startInput = document.getElementById("act-start");
    const endInput = document.getElementById("act-end");
    const categoryInput = document.getElementById("act-category");

    const name = nameInput.value.trim();
    if (!name) return;

    window.AetherStorage.addActivity({
        name: name,
        startTime: startInput.value,
        endTime: endInput.value,
        category: categoryInput.value
    });

    activityForm.reset();
    showToast("Activity Scheduled", `"${name}" added to your timeline.`, "📅");
    displayTimeline();
}

// Toggle activity completion
window.handleToggleActivity = function (actId) {
    window.AetherStorage.toggleActivity(actId);
    displayTimeline();
};

// Delete an activity
window.handleDeleteActivity = function (actId) {
    window.AetherStorage.deleteActivity(actId);
    showToast("Activity Removed", "Event was removed from timeline.", "🗑️");
    displayTimeline();
};

// ==========================================================================
// SMART PLANNER ALGORITHM (Rule-based optimization)
// Pulls live active quests from Quest Hall and allocates focused blocks
// ==========================================================================
function generateSmartPlan() {
    const user = window.AetherStorage.getCurrentUser();
    const quests = window.AetherStorage.getQuests(user.id);
    const activeQuests = quests.filter(q => !q.completed);

    // Sort quests: High priority first
    const highPriority = activeQuests.filter(q => q.priority === "High");
    const normalPriority = activeQuests.filter(q => q.priority !== "High");

    const quest1Name = highPriority[0] ? highPriority[0].name : "Priority Sprint: High Value Task";
    const quest2Name = highPriority[1] ? highPriority[1].name : (normalPriority[0] ? normalPriority[0].name : "Deep Study Session");

    const optimizedSchedule = [
        {
            id: "smart-1",
            name: "Morning Focus Prep & Guild Review",
            startTime: "08:00",
            endTime: "09:00",
            category: "Routine",
            completed: false
        },
        {
            id: "smart-2",
            name: `Focus Block: ${quest1Name}`,
            startTime: "09:00",
            endTime: "11:00",
            category: "Quest",
            completed: false
        },
        {
            id: "smart-3",
            name: "Midday Recovery & Coffee Break",
            startTime: "11:00",
            endTime: "11:30",
            category: "Break",
            completed: false
        },
        {
            id: "smart-4",
            name: `Secondary Focus: ${quest2Name}`,
            startTime: "11:30",
            endTime: "13:00",
            category: "Study",
            completed: false
        },
        {
            id: "smart-5",
            name: "Guild Lunch & Recharge",
            startTime: "13:00",
            endTime: "14:00",
            category: "Break",
            completed: false
        },
        {
            id: "smart-6",
            name: "Project Sprint & Implementation",
            startTime: "14:00",
            endTime: "16:30",
            category: "Project",
            completed: false
        },
        {
            id: "smart-7",
            name: "Evening Guild Leisure & Walk",
            startTime: "17:00",
            endTime: "18:30",
            category: "Free Time",
            completed: false
        }
    ];

    window.AetherStorage.savePlanner(user.id, optimizedSchedule);
    showToast("✨ Smart Plan Generated", "Weaved active quests into an optimized chronological timeline!", "🎯");
    displayTimeline();
}

// Event Listeners
if (activityForm) activityForm.addEventListener("submit", addActivity);
if (btnSmartGenerate) btnSmartGenerate.addEventListener("click", generateSmartPlan);

// Initialize
displayTimeline();
window.addEventListener("aether-planner-changed", displayTimeline);
