// ==========================================================================
// AETHER — STUDY SANCTUARY JAVASCRIPT (js/study.js)
// Simple, beginner-friendly Vanilla JS for study tracking & Pomodoro timer
// ==========================================================================

// Global state variables
let xp = 0;
let level = 1;

// Array of study session objects
let studySessions = [
    {
        subject: "Java Programming",
        topic: "Exception Handling & Custom Exceptions",
        time: "09:00 - 10:00",
        priority: "High",
        completed: false
    },
    {
        subject: "Java Programming",
        topic: "Collections Framework (ArrayList, HashMap)",
        time: "10:15 - 11:15",
        priority: "Normal",
        completed: false
    },
    {
        subject: "Mathematics",
        topic: "Matrices & Linear Algebra Determinants",
        time: "14:00 - 15:00",
        priority: "High",
        completed: false
    }
];

// Reference DOM elements
let studyForm = document.getElementById("study-form");
let studyList = document.getElementById("study-list");
let hudLevel = document.getElementById("hud-level");
let hudXpText = document.getElementById("hud-xp-text");
let hudXpBar = document.getElementById("hud-xp-bar");
let hudStudyCount = document.getElementById("hud-study-count") || document.getElementById("hud-completed-count");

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

// Update HUD progress display
function updateHUD() {
    hudLevel.textContent = "LEVEL " + level;
    hudXpText.textContent = xp + " / 100";
    hudXpBar.style.width = xp + "%";

    let completedTotal = 0;
    for (let i = 0; i < studySessions.length; i++) {
        if (studySessions[i].completed) {
            completedTotal++;
        }
    }
    hudStudyCount.textContent = "SESSIONS: " + completedTotal + " / " + studySessions.length;
}

// Display all study sessions on screen
function displayStudySessions() {
    studyList.innerHTML = "";

    if (studySessions.length === 0) {
        studyList.innerHTML = "<p style='color: #94a3b8; text-align: center; padding: 25px;'>No study sessions scheduled. Use the form above to add one!</p>";
        updateHUD();
        return;
    }

    for (let i = 0; i < studySessions.length; i++) {
        let session = studySessions[i];

        let card = document.createElement("div");
        card.className = "study-card";
        if (session.completed) {
            card.classList.add("completed");
        }

        let priorityBadge = session.priority === "High" ? 
            `<span class="priority-chip priority-high">High Priority</span>` : 
            `<span class="priority-chip priority-normal">Normal</span>`;

        card.innerHTML = `
            <div>
                <div style="margin-bottom: 6px; display: flex; align-items: center; gap: 8px;">
                    ${priorityBadge}
                    <span class="reward-tag">🎁 +25 XP</span>
                    <span style="font-size: 0.8rem; color: var(--color-cyan);">⏳ ${session.time}</span>
                </div>
                <h4 class="study-subject">${session.completed ? "✓ " : "📚 "}${session.subject}</h4>
                <p class="study-topic">Topic: ${session.topic}</p>
            </div>
            <div class="quest-actions">
                ${!session.completed ? `<button class="btn-complete" onclick="completeSession(${i})">✓ FINISH</button>` : `<span style="color: var(--color-green); font-weight: 700; font-size: 0.85rem;">COMPLETED</span>`}
                <button class="btn-delete" onclick="deleteSession(${i})">✕</button>
            </div>
        `;

        studyList.appendChild(card);
    }

    updateHUD();
}

// Add a new study session
function addStudySession(event) {
    event.preventDefault();

    let subjectInput = document.getElementById("study-subject");
    let topicInput = document.getElementById("study-topic");
    let timeInput = document.getElementById("study-time");
    let priorityInput = document.getElementById("study-priority");

    let newSession = {
        subject: subjectInput.value.trim(),
        topic: topicInput.value.trim(),
        time: timeInput.value.trim(),
        priority: priorityInput.value,
        completed: false
    };

    studySessions.push(newSession);

    // Reset form
    studyForm.reset();

    showToast("Session Scheduled", newSession.subject + " added to your study plan.", "📚");

    displayStudySessions();
}

// Complete a study session (+25 XP)
function completeSession(index) {
    if (!studySessions[index].completed) {
        studySessions[index].completed = true;

        xp = xp + 25;

        // Check for level up
        if (xp >= 100) {
            xp = xp - 100;
            level++;
            showToast("⭐ LEVEL UP!", "Study mastery increased! You reached Level " + level + "!", "🎓");
        } else {
            showToast("Session Complete!", "Scholar reward claimed: +25 XP earned!", "✨");
        }

        displayStudySessions();
    }
}

// Delete a study session
function deleteSession(index) {
    let removed = studySessions[index].subject;
    studySessions.splice(index, 1);
    showToast("Session Removed", removed + " deleted.", "🗑️");
    displayStudySessions();
}

// Form submit listener
studyForm.addEventListener("submit", addStudySession);

// ==========================================================================
// POMODORO FOCUS TIMER LOGIC
// Simple countdown timer (25 minutes = 1500 seconds)
// ==========================================================================
let totalSeconds = 25 * 60;
let timerInterval = null;
let timerRunning = false;

let timerDisplay = document.getElementById("timer-display");
let startBtn = document.getElementById("timer-start-btn");
let pauseBtn = document.getElementById("timer-pause-btn");
let resetBtn = document.getElementById("timer-reset-btn");

function updateTimerDisplay() {
    let minutes = Math.floor(totalSeconds / 60);
    let seconds = totalSeconds % 60;

    // Pad with leading zero
    let minStr = minutes < 10 ? "0" + minutes : minutes;
    let secStr = seconds < 10 ? "0" + seconds : seconds;

    timerDisplay.textContent = minStr + ":" + secStr;
}

function startTimer() {
    if (!timerRunning) {
        timerRunning = true;
        timerInterval = setInterval(function() {
            if (totalSeconds > 0) {
                totalSeconds--;
                updateTimerDisplay();
            } else {
                clearInterval(timerInterval);
                timerRunning = false;
                showToast("Pomodoro Complete!", "Great focus session! You earned +25 bonus XP.", "🔔");
                xp = xp + 25;
                if (xp >= 100) {
                    xp = xp - 100;
                    level++;
                }
                updateHUD();
            }
        }, 1000);
    }
}

function pauseTimer() {
    if (timerRunning) {
        clearInterval(timerInterval);
        timerRunning = false;
    }
}

function resetTimer() {
    pauseTimer();
    totalSeconds = 25 * 60;
    updateTimerDisplay();
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

// Initial display on load
displayStudySessions();
updateTimerDisplay();
