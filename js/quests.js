// ==========================================================================
// AETHER — QUEST HALL & SMART TO-DO ENGINE (js/quests.js)
// Full state management: Add, Inline Edit, Delete, Toggle Complete,
// Priority Levels, Overdue Highlighting, Search, Filter Tabs, Sort & Bulk Actions.
// ==========================================================================

// Global component state
let currentFilter = "all";
let searchQuery = "";
let currentSort = "due-date";
let editingTaskId = null;

// Helpers: format date nicely
function formatDueDate(isoString) {
    if (!isoString) return "No deadline set";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;

    const options = {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    };
    return d.toLocaleString(undefined, options);
}

// Show fantasy toast notification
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

// Set default datetime in add form (tomorrow same hour)
function setDefaultDeadlineInput() {
    const deadlineInput = document.getElementById("quest-deadline");
    if (!deadlineInput) return;

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    // Format to YYYY-MM-DDTHH:mm
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");
    const hours = String(tomorrow.getHours()).padStart(2, "0");
    const minutes = "00";

    deadlineInput.value = `${year}-${month}-${day}T${hours}:${minutes}`;
}

// ==========================================================================
// RENDER QUESTS & PROGRESS SUMMARY
// ==========================================================================
function renderQuests() {
    if (!window.AetherStorage) return;

    const allQuests = window.AetherStorage.getQuests();
    const taskStats = window.AetherStorage.getTaskStats(allQuests);

    // 1. Update Progress Summary Card
    const summarySubtext = document.getElementById("summary-subtext");
    const summaryProgressBar = document.getElementById("summary-progress-bar");
    const pillPending = document.getElementById("pill-pending");
    const pillCompleted = document.getElementById("pill-completed");
    const pillOverdue = document.getElementById("pill-overdue");

    if (summarySubtext) {
        summarySubtext.textContent = `${taskStats.completed} of ${taskStats.total} Quests Completed (${taskStats.percent}%)`;
    }
    if (summaryProgressBar) {
        summaryProgressBar.style.width = `${taskStats.percent}%`;
    }
    if (pillPending) pillPending.textContent = `⏳ ${taskStats.pending} Pending`;
    if (pillCompleted) pillCompleted.textContent = `✓ ${taskStats.completed} Completed`;
    if (pillOverdue) {
        pillOverdue.textContent = `⚠️ ${taskStats.overdue} Overdue`;
        pillOverdue.style.display = taskStats.overdue > 0 ? "inline-flex" : "none";
    }

    // 2. Update Filter Tab Counts
    const countAll = document.getElementById("count-all");
    const countActive = document.getElementById("count-active");
    const countCompleted = document.getElementById("count-completed");

    if (countAll) countAll.textContent = taskStats.total;
    if (countActive) countActive.textContent = taskStats.pending;
    if (countCompleted) countCompleted.textContent = taskStats.completed;

    // 3. Compute Visible Quests (Filter, Search, Sort)
    const visibleQuests = window.AetherStorage.computeVisibleTasks(allQuests, {
        filterTab: currentFilter,
        searchQuery: searchQuery,
        sortBy: currentSort
    });

    const activeListCount = document.getElementById("active-list-count");
    if (activeListCount) {
        activeListCount.textContent = `Showing ${visibleQuests.length} of ${allQuests.length} bounties`;
    }

    // 4. Render Quest Cards List
    const questListContainer = document.getElementById("quest-list");
    if (!questListContainer) return;

    if (visibleQuests.length === 0) {
        let emptyMessage = "No quests match your current filter or search criteria.";
        if (allQuests.length === 0) {
            emptyMessage = "The notice board is clear! Dispatch a new quest above to embark.";
        }

        questListContainer.innerHTML = `
            <div class="empty-quest-state">
                <span class="empty-icon">🛡️</span>
                <h4>No Quests Found</h4>
                <p>${emptyMessage}</p>
            </div>
        `;
        return;
    }

    let cardsHtml = "";
    visibleQuests.forEach(task => {
        const isEditing = (task.id === editingTaskId);
        const isOverdue = window.AetherStorage.isOverdue(task.dueDate) && !task.completed;

        // Card classes
        let cardClasses = ["quest-card"];
        if (task.completed) cardClasses.push("quest-completed");
        if (isOverdue) cardClasses.push("quest-card-overdue");
        if (isEditing) cardClasses.push("quest-card-editing");

        // Priority class
        let priorityClass = "priority-normal";
        let priorityBadgeText = "Low";
        if (task.priority === "High") {
            priorityClass = "priority-high";
            priorityBadgeText = "High";
        } else if (task.priority === "Medium" || task.priority === "Normal") {
            priorityClass = "priority-medium";
            priorityBadgeText = "Medium";
        }

        if (isEditing) {
            // Render Inline Edit Mode
            cardsHtml += `
                <div class="${cardClasses.join(' ')}" id="card-${task.id}">
                    <div class="inline-edit-form">
                        <div class="form-group" style="margin-bottom: 10px;">
                            <label class="form-label">Quest Title</label>
                            <input type="text" class="form-control edit-input-name" value="${escapeHtml(task.name)}" required>
                        </div>
                        <div class="inline-edit-grid">
                            <div class="form-group">
                                <label class="form-label">Priority</label>
                                <select class="form-control edit-input-priority">
                                    <option value="High" ${task.priority === 'High' ? 'selected' : ''}>🔴 High</option>
                                    <option value="Medium" ${task.priority === 'Medium' ? 'selected' : ''}>🟡 Medium</option>
                                    <option value="Low" ${task.priority === 'Low' ? 'selected' : ''}>🟢 Low</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Due Date & Time</label>
                                <input type="datetime-local" class="form-control edit-input-deadline" value="${task.dueDate || ''}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Estimated Duration</label>
                                <input type="text" class="form-control edit-input-time" value="${escapeHtml(task.estimatedTime || '1 hour')}">
                            </div>
                        </div>
                        <div class="inline-edit-actions">
                            <button type="button" class="btn-save-inline" onclick="saveInlineEdit('${task.id}')">
                                💾 Save Changes
                            </button>
                            <button type="button" class="btn-cancel-inline" onclick="cancelInlineEdit()">
                                ✖ Cancel
                            </button>
                        </div>
                    </div>
                </div>
            `;
        } else {
            // Normal Card Mode
            cardsHtml += `
                <div class="${cardClasses.join(' ')}" id="card-${task.id}">
                    <div class="quest-checkbox-wrapper">
                        <input type="checkbox" 
                               class="quest-custom-checkbox" 
                               id="chk-${task.id}" 
                               ${task.completed ? 'checked' : ''} 
                               onchange="handleToggleQuest('${task.id}')"
                               title="Mark quest completed or active">
                    </div>

                    <div class="quest-content">
                        <div class="quest-header-row">
                            <h4 class="quest-title ${task.completed ? 'title-completed' : ''}">${escapeHtml(task.name)}</h4>
                            <div class="quest-badges">
                                ${isOverdue ? '<span class="badge-overdue">⚠️ OVERDUE</span>' : ''}
                                <span class="priority-chip ${priorityClass}">${priorityBadgeText}</span>
                            </div>
                        </div>

                        <div class="quest-meta-row">
                            <span class="quest-meta-item">
                                <span class="meta-icon">📅</span> 
                                <span class="${isOverdue ? 'meta-overdue-text' : ''}">Due: ${formatDueDate(task.dueDate)}</span>
                            </span>
                            <span class="quest-meta-item">
                                <span class="meta-icon">⏱️</span> ${escapeHtml(task.estimatedTime || '1 hr')}
                            </span>
                            ${task.completed ? '<span class="quest-meta-item status-cleared">✓ Cleared</span>' : ''}
                        </div>
                    </div>

                    <div class="quest-card-actions">
                        <button type="button" class="btn-action-icon btn-edit-quest" onclick="startInlineEdit('${task.id}')" title="Edit quest inline">
                            ✏️
                        </button>
                        <button type="button" class="btn-action-icon btn-delete-quest" onclick="handleDeleteQuest('${task.id}')" title="Banish quest">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
        }
    });

    questListContainer.innerHTML = cardsHtml;
}

// Simple HTML escaping helper for security
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ==========================================================================
// INTERACTIVE ACTIONS & HANDLERS
// ==========================================================================

// Toggle Complete
window.handleToggleQuest = function (taskId) {
    if (!window.AetherStorage) return;
    const result = window.AetherStorage.toggleTask(taskId);

    if (result && result.toggledTask) {
        if (result.toggledTask.completed) {
            const reward = result.rewardResult;
            let msg = "Quest completed! Earned experience & coins.";
            if (reward && reward.leveledUp) {
                msg = `⭐ LEVEL UP! You reached LEVEL ${reward.level}! Earned +50 Bonus Coins!`;
                showToast("LEVEL UP!", msg, "🎉");
            } else {
                showToast("Quest Completed!", msg, "⚔️");
            }
        } else {
            showToast("Quest Re-activated", "Quest returned to active duty.", "🔄");
        }
    }
    renderQuests();
};

// Start Inline Edit
window.startInlineEdit = function (taskId) {
    editingTaskId = taskId;
    renderQuests();
};

// Cancel Inline Edit
window.cancelInlineEdit = function () {
    editingTaskId = null;
    renderQuests();
};

// Save Inline Edit
window.saveInlineEdit = function (taskId) {
    const cardEl = document.getElementById(`card-${taskId}`);
    if (!cardEl) return;

    const nameInput = cardEl.querySelector(".edit-input-name");
    const priorityInput = cardEl.querySelector(".edit-input-priority");
    const deadlineInput = cardEl.querySelector(".edit-input-deadline");
    const timeInput = cardEl.querySelector(".edit-input-time");

    const newName = nameInput ? nameInput.value.trim() : "";
    if (!newName) {
        showToast("Error", "Quest name cannot be empty.", "⚠️");
        return;
    }

    window.AetherStorage.updateTask(taskId, {
        name: newName,
        priority: priorityInput ? priorityInput.value : "Medium",
        dueDate: deadlineInput ? deadlineInput.value : "",
        estimatedTime: timeInput ? timeInput.value.trim() : "1 hour"
    });

    editingTaskId = null;
    showToast("Quest Updated", "Changes saved successfully.", "💾");
    renderQuests();
};

// Delete Quest
window.handleDeleteQuest = function (taskId) {
    if (!window.AetherStorage) return;
    window.AetherStorage.deleteTask(taskId);
    showToast("Bounty Banished", "The quest was removed from the board.", "🗑️");
    renderQuests();
};

// ==========================================================================
// DOM INITIALIZATION & EVENT LISTENERS
// ==========================================================================
document.addEventListener("DOMContentLoaded", function () {
    setDefaultDeadlineInput();
    renderQuests();

    // 1. Add Quest Form Submission
    const questForm = document.getElementById("quest-form");
    if (questForm) {
        questForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const nameInput = document.getElementById("quest-name");
            const priorityInput = document.getElementById("quest-priority");
            const deadlineInput = document.getElementById("quest-deadline");
            const timeInput = document.getElementById("quest-time");

            const name = nameInput.value.trim();
            if (!name) return;

            window.AetherStorage.addTask({
                name: name,
                priority: priorityInput.value,
                dueDate: deadlineInput.value,
                estimatedTime: timeInput.value.trim() || "1 hour"
            });

            // Reset form
            nameInput.value = "";
            setDefaultDeadlineInput();
            timeInput.value = "1 hour";

            showToast("New Bounty Dispatched!", `"${name}" added to board.`, "📜");
            renderQuests();
        });
    }

    // 2. Filter Tabs
    const filterTabs = document.querySelectorAll(".filter-tab-btn");
    filterTabs.forEach(btn => {
        btn.addEventListener("click", function () {
            filterTabs.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            currentFilter = this.dataset.filter || "all";
            renderQuests();
        });
    });

    // 3. Search Box & Clear Button
    const searchInput = document.getElementById("quest-search-input");
    const btnClearSearch = document.getElementById("btn-clear-search");

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            searchQuery = this.value;
            if (btnClearSearch) {
                btnClearSearch.style.display = searchQuery ? "inline-flex" : "none";
            }
            renderQuests();
        });
    }

    if (btnClearSearch) {
        btnClearSearch.addEventListener("click", function () {
            if (searchInput) searchInput.value = "";
            searchQuery = "";
            btnClearSearch.style.display = "none";
            renderQuests();
        });
    }

    // 4. Sort Dropdown
    const sortSelect = document.getElementById("quest-sort-select");
    if (sortSelect) {
        sortSelect.addEventListener("change", function () {
            currentSort = this.value;
            renderQuests();
        });
    }

    // 5. Bulk Actions
    const btnMarkAll = document.getElementById("btn-mark-all-done");
    if (btnMarkAll) {
        btnMarkAll.addEventListener("click", function () {
            window.AetherStorage.markAllTasksDone();
            showToast("All Quests Cleared!", "Unbelievable valor! All quests marked completed.", "🏆");
            renderQuests();
        });
    }

    const btnClearCompleted = document.getElementById("btn-clear-completed");
    if (btnClearCompleted) {
        btnClearCompleted.addEventListener("click", function () {
            window.AetherStorage.clearCompletedTasks();
            showToast("Board Purged", "All completed quests archived from board.", "🧹");
            renderQuests();
        });
    }

    // Listen to external quest changes (e.g., from other pages or tabs)
    window.addEventListener("aether-quests-changed", renderQuests);
});
