// ==========================================================================
// AETHER — QUEST HALL JAVASCRIPT (js/quests.js)
// Simple, beginner-friendly Vanilla JS for task management & gamified rewards
// ==========================================================================

// Global state variables for player progression
let xp = 0;
let coins = 50;
let level = 1;

// Array of quest objects
let tasks = [
    {
        name: "Java Exception Handling Assignment",
        priority: "High",
        deadline: "Tomorrow 5 PM",
        time: "2 hours",
        completed: false
    },
    {
        name: "Mathematics Matrices Practice",
        priority: "Normal",
        deadline: "Friday 11 AM",
        time: "1.5 hours",
        completed: false
    },
    {
        name: "Read Database Normalization Notes",
        priority: "Normal",
        deadline: "Saturday",
        time: "1 hour",
        completed: false
    }
];

// Reference DOM elements
let questForm = document.getElementById("quest-form");
let questList = document.getElementById("quest-list");
let hudLevel = document.getElementById("hud-level");
let hudXpText = document.getElementById("hud-xp-text");
let hudXpBar = document.getElementById("hud-xp-bar");
let hudCoins = document.getElementById("hud-coins");
let hudCompletedCount = document.getElementById("hud-completed-count");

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

// Update the Shared HUD numbers on the screen
function updateHUD() {
    hudLevel.textContent = "LEVEL " + level;
    hudXpText.textContent = xp + " / 100";
    hudXpBar.style.width = xp + "%";
    hudCoins.textContent = "🪙 " + coins + " COINS";

    // Count completed tasks
    let completedTotal = 0;
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed) {
            completedTotal++;
        }
    }
    hudCompletedCount.textContent = "TODAY " + completedTotal + " / " + tasks.length;
}

// Add reward points and check for Level Up
function awardRewards(priority) {
    let earnedXP = 20;
    let earnedCoins = 10;

    // High priority grants higher rewards
    if (priority === "High") {
        earnedXP = 30;
        earnedCoins = 15;
    }

    xp = xp + earnedXP;
    coins = coins + earnedCoins;

    // Check if player has enough XP to level up
    if (xp >= 100) {
        xp = xp - 100;
        level++;
        showToast("⭐ LEVEL UP!", "Congratulations! You reached Level " + level + "!", "🌟");
    } else {
        showToast("✓ QUEST COMPLETED!", "+" + earnedXP + " XP and +" + earnedCoins + " Coins awarded!", "🎉");
    }

    updateHUD();
}

// Display all tasks on the screen
function displayTasks() {
    questList.innerHTML = "";

    if (tasks.length === 0) {
        questList.innerHTML = "<p style='color: #94a3b8; text-align: center; padding: 30px;'>No active quests. Add a new quest above to embark!</p>";
        updateHUD();
        return;
    }

    for (let i = 0; i < tasks.length; i++) {
        let task = tasks[i];

        // Create quest card container
        let card = document.createElement("div");
        card.className = "quest-card";
        if (task.priority === "High") {
            card.classList.add("priority-high-card");
        } else {
            card.classList.add("priority-normal-card");
        }

        if (task.completed) {
            card.classList.add("completed");
        }

        // Determine reward text
        let xpReward = task.priority === "High" ? 30 : 20;
        let coinReward = task.priority === "High" ? 15 : 10;
        let priorityClass = task.priority === "High" ? "priority-high" : "priority-normal";

        // HTML structure for card
        card.innerHTML = `
            <div class="quest-details">
                <div class="quest-top-meta">
                    <span class="priority-chip ${priorityClass}">${task.priority} Priority</span>
                    <span class="reward-tag">🎁 +${xpReward} XP & +${coinReward} Coins</span>
                </div>
                <h4 class="quest-title">${task.completed ? "✓ " : "⚔️ "}${task.name}</h4>
                <div class="quest-bottom-meta">
                    <span>📅 Deadline: <strong>${task.deadline}</strong></span>
                    <span>⏳ Estimated Time: <strong>${task.time}</strong></span>
                </div>
            </div>
            <div class="quest-actions">
                ${!task.completed ? `<button class="btn-complete" onclick="completeTask(${i})">✓ COMPLETE</button>` : `<span style="color: var(--color-green); font-weight: 700; font-size: 0.85rem;">COMPLETED</span>`}
                <button class="btn-delete" onclick="deleteTask(${i})">✕ DELETE</button>
            </div>
        `;

        questList.appendChild(card);
    }

    updateHUD();
}

// Add a new task from the form
function addTask(event) {
    event.preventDefault();

    let nameInput = document.getElementById("quest-name");
    let priorityInput = document.getElementById("quest-priority");
    let deadlineInput = document.getElementById("quest-deadline");
    let timeInput = document.getElementById("quest-time");

    let newTask = {
        name: nameInput.value.trim(),
        priority: priorityInput.value,
        deadline: deadlineInput.value.trim(),
        time: timeInput.value.trim(),
        completed: false
    };

    tasks.push(newTask);

    // Reset form inputs
    questForm.reset();

    showToast("Quest Added", newTask.name + " has been added to your quest board!", "📜");

    displayTasks();
}

// Mark a task as completed
function completeTask(index) {
    if (!tasks[index].completed) {
        tasks[index].completed = true;
        awardRewards(tasks[index].priority);
        displayTasks();
    }
}

// Delete a task from the list
function deleteTask(index) {
    let deletedName = tasks[index].name;
    tasks.splice(index, 1);
    showToast("Quest Removed", deletedName + " was deleted.", "🗑️");
    displayTasks();
}

// Event Listeners
questForm.addEventListener("submit", addTask);

// Initial display on page load
displayTasks();
