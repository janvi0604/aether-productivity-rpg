// ==========================================================================
// AETHER — REWARD SHOP JAVASCRIPT (js/shop.js)
// Simple, beginner-friendly Vanilla JS for purchasing productivity rewards
// ==========================================================================

// Global coins variable
let coins = 240;
let claimedCount = 0;

// Inventory of rewards
let rewards = [
    {
        name: "Coffee Break",
        cost: 50,
        icon: "☕",
        desc: "Step away from the screen for a fresh cup of coffee or tea."
    },
    {
        name: "Watch an Episode",
        cost: 100,
        icon: "🎬",
        desc: "Enjoy one 30-minute episode of your favorite anime or TV show."
    },
    {
        name: "30 Minutes Gaming",
        cost: 150,
        icon: "🎮",
        desc: "Relax with a fun 30-minute session on PC, console, or mobile."
    },
    {
        name: "Social Media Break",
        cost: 50,
        icon: "📱",
        desc: "Enjoy 15 minutes of guilt-free browsing on Instagram or Reddit."
    },
    {
        name: "Sweet Treat / Dessert",
        cost: 75,
        icon: "🍰",
        desc: "Savor a delicious snack, pastry, or scoop of ice cream."
    },
    {
        name: "Full Music Album",
        cost: 60,
        icon: "🎧",
        desc: "Lie back and listen through an entire music album uninterrupted."
    }
];

// Array to store claimed rewards
let claimedRewards = [];

// DOM elements
let shopGrid = document.getElementById("shop-grid");
let hudShopCoins = document.getElementById("hud-shop-coins") || document.getElementById("hud-coins");
let bannerCoinAmount = document.getElementById("banner-coin-amount");
let hudClaimedCount = document.getElementById("hud-claimed-count") || document.getElementById("hud-completed-count");
let customForm = document.getElementById("custom-reward-form");
let claimedSection = document.getElementById("claimed-section");
let claimedList = document.getElementById("claimed-list");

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

// Update the HUD and Banner coin count
function updateShopDisplay() {
    hudShopCoins.textContent = "🪙 " + coins + " COINS";
    bannerCoinAmount.textContent = "🪙 " + coins + " COINS";
    hudClaimedCount.textContent = "UNLOCKED: " + claimedCount;
}

// Display all reward cards in the shop
function displayRewards() {
    shopGrid.innerHTML = "";

    for (let i = 0; i < rewards.length; i++) {
        let item = rewards[i];

        let card = document.createElement("div");
        card.className = "shop-item-card";

        card.innerHTML = `
            <div class="shop-item-icon">${item.icon}</div>
            <h4 class="shop-item-name">${item.name}</h4>
            <p class="shop-item-desc">${item.desc}</p>
            <div class="shop-item-price">🪙 ${item.cost} COINS</div>
            <button class="btn-buy" onclick="buyReward(${i})">BUY REWARD</button>
        `;

        shopGrid.appendChild(card);
    }

    updateShopDisplay();
}

// Purchase a reward
function buyReward(index) {
    let item = rewards[index];

    // Check if user has enough coins
    if (coins >= item.cost) {
        // Subtract cost from coin balance
        coins = coins - item.cost;
        claimedCount++;

        showToast("🎉 REWARD UNLOCKED!", "You purchased " + item.name + "! Enjoy your break.", "🎁");

        // Record into claimed rewards
        let timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        claimedRewards.push({
            name: item.name,
            cost: item.cost,
            icon: item.icon,
            time: timestamp
        });

        renderClaimedList();
        updateShopDisplay();
    } else {
        // Not enough coins
        showToast("⚠️ NOT ENOUGH COINS", "You need " + (item.cost - coins) + " more coins to buy this reward.", "❌");
    }
}

// Render claimed rewards list
function renderClaimedList() {
    if (claimedRewards.length > 0) {
        claimedSection.style.display = "block";
        claimedList.innerHTML = "";

        for (let i = claimedRewards.length - 1; i >= 0; i--) {
            let item = claimedRewards[i];
            let row = document.createElement("div");
            row.className = "quest-card completed";
            row.innerHTML = `
                <div class="quest-details">
                    <h4 class="quest-title">${item.icon} ${item.name}</h4>
                    <p style="font-size: 0.82rem; color: #94a3b8;">Unlocked at ${item.time} for 🪙 ${item.cost} coins.</p>
                </div>
                <span style="color: var(--color-gold); font-weight: 700; font-size: 0.85rem;">CLAIMED</span>
            `;
            claimedList.appendChild(row);
        }
    }
}

// Add custom reward
function addCustomReward(event) {
    event.preventDefault();

    let nameInput = document.getElementById("reward-name");
    let costInput = document.getElementById("reward-cost");
    let iconInput = document.getElementById("reward-icon");

    let newReward = {
        name: nameInput.value.trim(),
        cost: parseInt(costInput.value),
        icon: iconInput.value.trim() || "🎁",
        desc: "Custom player reward added to your personalized catalog."
    };

    rewards.push(newReward);
    customForm.reset();

    showToast("Reward Added", newReward.name + " is now available for " + newReward.cost + " coins!", "✨");

    displayRewards();
}

customForm.addEventListener("submit", addCustomReward);

// Initial display on page load
displayRewards();
