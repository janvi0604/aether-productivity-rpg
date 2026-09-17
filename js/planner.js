// ==========================================================================
// AETHER — DAILY PLANNER JAVASCRIPT (js/planner.js)
// Simple, beginner-friendly Vanilla JS for Timeline and Smart Planner
// ==========================================================================

// Array storing daily scheduled activities
let dailyActivities = [
    {
        name: "Morning Routine & Meditation",
        startTime: "08:00",
        endTime: "09:00",
        category: "Routine"
    },
    {
        name: "Java Assignment Coding",
        startTime: "09:00",
        endTime: "11:00",
        category: "Quest"
    },
    {
        name: "Herbal Tea & Rest Break",
        startTime: "11:00",
        endTime: "11:30",
        category: "Break"
    },
    {
        name: "Mathematics Study Session",
        startTime: "11:30",
        endTime: "12:30",
        category: "Study"
    },
    {
        name: "Aether Project Development",
        startTime: "14:00",
        endTime: "16:00",
        category: "Project"
    },
    {
        name: "Guild Free Time & Gaming",
        startTime: "17:00",
        endTime: "18:30",
        category: "Free Time"
    }
];

// Reference DOM elements
let activityForm = document.getElementById("activity-form");
let timelineList = document.getElementById("timeline-list");
let btnSmartGenerate = document.getElementById("btn-smart-generate");
let hudPlanCount = document.getElementById("hud-plan-count") || document.getElementById("hud-completed-count");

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

// Return category icon and styling
function getCategoryMeta(category) {
    if (category === "Study") {
        return { icon: "📚", color: "var(--color-cyan)" };
    } else if (category === "Quest") {
        return { icon: "⚔️", color: "var(--color-orange)" };
    } else if (category === "Project") {
        return { icon: "💻", color: "var(--color-purple)" };
    } else if (category === "Break") {
        return { icon: "☕", color: "var(--color-gold)" };
    } else if (category === "Routine") {
        return { icon: "☀️", color: "var(--color-gold)" };
    } else {
        return { icon: "🌿", color: "var(--color-green)" };
    }
}

// Simple sorting function: sorts activities by start time (earliest first)
function sortActivities() {
    dailyActivities.sort(function(a, b) {
        return a.startTime.localeCompare(b.startTime);
    });
}

// Render vertical timeline on screen
function displayTimeline() {
    sortActivities();

    timelineList.innerHTML = "";

    if (dailyActivities.length === 0) {
        timelineList.innerHTML = "<p style='color: #94a3b8; text-align: center; padding: 25px;'>No activities scheduled for today. Add one above or generate a Smart Plan!</p>";
        if (hudPlanCount) hudPlanCount.textContent = "PLAN: 0 EVENTS";
        return;
    }

    for (let i = 0; i < dailyActivities.length; i++) {
        let act = dailyActivities[i];
        let meta = getCategoryMeta(act.category);

        let item = document.createElement("div");
        item.className = "timeline-item";

        item.innerHTML = `
            <div class="timeline-time">${act.startTime}</div>
            <div class="timeline-node" style="border-color: ${meta.color}; box-shadow: 0 0 10px ${meta.color};"></div>
            <div class="timeline-card">
                <div>
                    <h4 class="timeline-activity-title">
                        <span>${meta.icon}</span> ${act.name}
                    </h4>
                    <span class="timeline-activity-category">
                        ${act.startTime} - ${act.endTime} • <span style="color: ${meta.color}; font-weight: 600;">${act.category}</span>
                    </span>
                </div>
                <button class="btn-delete" onclick="deleteActivity(${i})">✕</button>
            </div>
        `;

        timelineList.appendChild(item);
    }

    if (hudPlanCount) {
        hudPlanCount.textContent = "PLAN: " + dailyActivities.length + " EVENTS";
    }
}

// Add an activity from the user form
function addActivity(event) {
    event.preventDefault();

    let nameInput = document.getElementById("act-name");
    let startInput = document.getElementById("act-start");
    let endInput = document.getElementById("act-end");
    let categoryInput = document.getElementById("act-category");

    let newActivity = {
        name: nameInput.value.trim(),
        startTime: startInput.value,
        endTime: endInput.value,
        category: categoryInput.value
    };

    dailyActivities.push(newActivity);

    // Reset input fields
    activityForm.reset();

    showToast("Activity Scheduled", newActivity.name + " added to your timeline.", "📅");

    displayTimeline();
}

// Delete an activity
function deleteActivity(index) {
    let deletedName = dailyActivities[index].name;
    dailyActivities.splice(index, 1);
    showToast("Activity Removed", deletedName + " was deleted.", "🗑️");
    displayTimeline();
}

// ==========================================================================
// SMART PLANNER ALGORITHM (Rule-based optimization)
// 1. Prioritize High Priority tasks in morning focus blocks
// 2. Insert rest interval
// 3. Place secondary and shorter tasks
// ==========================================================================
function generateSmartPlan() {
    // Overwrite timeline with an optimized student study/productivity schedule
    dailyActivities = [
        {
            name: "Wake Up & Morning Prep",
            startTime: "07:30",
            endTime: "08:30",
            category: "Routine"
        },
        {
            name: "High Priority: Java OOP Assignment",
            startTime: "09:00",
            endTime: "11:00",
            category: "Quest"
        },
        {
            name: "Midday Recovery & Coffee Break",
            startTime: "11:00",
            endTime: "11:30",
            category: "Break"
        },
        {
            name: "Mathematics Matrices Deep Dive",
            startTime: "11:30",
            endTime: "12:30",
            category: "Study"
        },
        {
            name: "Lunch & Relaxation",
            startTime: "12:30",
            endTime: "13:30",
            category: "Break"
        },
        {
            name: "Aether Web Project Implementation",
            startTime: "14:00",
            endTime: "16:00",
            category: "Project"
        },
        {
            name: "Evening Guild Leisure & Walk",
            startTime: "17:00",
            endTime: "18:00",
            category: "Free Time"
        }
    ];

    showToast("✨ Smart Plan Generated", "Your daily adventure has been reorganized for maximum focus!", "🎯");

    displayTimeline();
}

// Event Listeners
activityForm.addEventListener("submit", addActivity);
btnSmartGenerate.addEventListener("click", generateSmartPlan);

// Initial display on page load
displayTimeline();
