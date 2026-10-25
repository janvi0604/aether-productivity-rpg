// ==========================================================================
// AETHER — HERO PORTAL & AUTHENTICATION SCRIPT (js/login.js)
// Handles Login, Hero Summoning (Sign Up), Class selection, and Session state.
// ==========================================================================

const CLASS_METADATA = {
    Scholar: { icon: "📜", perk: "+10% XP on Study Sessions" },
    Warrior: { icon: "⚔️", perk: "+20% Gold on Bounties" },
    Mage: { icon: "🧙", perk: "+15% Focus Shield" },
    Rogue: { icon: "🗡️", perk: "Agile Deadline Dash" },
    Paladin: { icon: "🛡️", perk: "Unbreakable Streak Shield" }
};

document.addEventListener("DOMContentLoaded", function () {
    // DOM Elements
    const tabLogin = document.getElementById("tab-btn-login");
    const tabRegister = document.getElementById("tab-btn-register");
    const formLogin = document.getElementById("form-login");
    const formRegister = document.getElementById("form-register");
    const btnGuestPlay = document.getElementById("btn-guest-play");
    const btnPortalLogout = document.getElementById("btn-portal-logout");
    const portalCrestIcon = document.getElementById("portal-crest-icon");

    // Session Elements
    const activeHeroAvatar = document.getElementById("active-hero-avatar");
    const activeHeroName = document.getElementById("active-hero-name");
    const activeHeroClass = document.getElementById("active-hero-class");

    // Class selection cards
    const classOptionCards = document.querySelectorAll(".class-option-card");

    // ----------------------------------------------------------------------
    // Tab Switching
    // ----------------------------------------------------------------------
    tabLogin.addEventListener("click", function () {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        formLogin.classList.add("active");
        formRegister.classList.remove("active");
        portalCrestIcon.textContent = "🔮";
    });

    tabRegister.addEventListener("click", function () {
        tabRegister.classList.add("active");
        tabLogin.classList.remove("active");
        formRegister.classList.add("active");
        formLogin.classList.remove("active");
        portalCrestIcon.textContent = "✨";
    });

    // ----------------------------------------------------------------------
    // Class Picker Selection
    // ----------------------------------------------------------------------
    classOptionCards.forEach(card => {
        card.addEventListener("click", function () {
            classOptionCards.forEach(c => c.classList.remove("active"));
            this.classList.add("active");
            const radio = this.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;

            const selectedClass = radio ? radio.value : "Warrior";
            if (CLASS_METADATA[selectedClass]) {
                portalCrestIcon.textContent = CLASS_METADATA[selectedClass].icon;
            }
        });
    });

    // ----------------------------------------------------------------------
    // Update Active Hero Banner
    // ----------------------------------------------------------------------
    function refreshSessionBanner() {
        const sessionContainer = document.getElementById("auth-current-session");
        if (!window.AetherStorage || !sessionContainer) return;

        const isAuth = window.AetherStorage.isAuthenticated();
        const current = window.AetherStorage.getAuthenticatedUser();

        if (isAuth && current) {
            sessionContainer.style.display = "block";
            activeHeroAvatar.textContent = current.avatar || "⚔️";
            activeHeroName.textContent = current.heroName || current.username;
            activeHeroClass.textContent = `Class: ${current.heroClass} • Level ${current.level || 1} ${current.isGuest ? '(Guest)' : ''}`;
            btnPortalLogout.style.display = "inline-flex";

            // Add Enter Realm button if not already present
            let enterBtn = document.getElementById("btn-portal-enter-realm");
            if (!enterBtn) {
                enterBtn = document.createElement("a");
                enterBtn.id = "btn-portal-enter-realm";
                enterBtn.href = "index.html";
                enterBtn.className = "btn-enter-world-chip";
                enterBtn.innerHTML = "<span>🏰</span> Enter World ➔";
                btnPortalLogout.parentNode.insertBefore(enterBtn, btnPortalLogout);
            }
        } else {
            sessionContainer.style.display = "none";
        }
    }

    refreshSessionBanner();

    // ----------------------------------------------------------------------
    // Login Submission
    // ----------------------------------------------------------------------
    formLogin.addEventListener("submit", function (e) {
        e.preventDefault();
        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;

        if (!username || !password) {
            showToast("Missing Runes", "Please enter both Hero Name and Secret Key.", "⚠️");
            return;
        }

        try {
            const user = window.AetherStorage.loginUser(username, password);
            showToast("Welcome Back!", `Hero ${user.heroName || user.username} has entered the realm.`, user.avatar || "🔮");
            refreshSessionBanner();
            if (typeof renderHeader === "function") renderHeader();

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1200);
        } catch (err) {
            showToast("Authentication Failed", err.message, "❌");
        }
    });

    // ----------------------------------------------------------------------
    // Validation Helpers
    // ----------------------------------------------------------------------
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    // Supports 10-digit phone number or optional country code (e.g., +91 or +1)
    const phoneRegex = /^(\+?[1-9]\d{0,3})?[-.\s]?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}$/;

    function setFieldError(fieldId, errorId, message) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(errorId);
        if (field) field.classList.add("input-error");
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = "block";
        }
    }

    function clearFieldError(fieldId, errorId) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(errorId);
        if (field) field.classList.remove("input-error");
        if (errorEl) {
            errorEl.textContent = "";
            errorEl.style.display = "none";
        }
    }

    function clearAllRegisterErrors() {
        clearFieldError("reg-username", "error-reg-username");
        clearFieldError("reg-email", "error-reg-email");
        clearFieldError("reg-phone", "error-reg-phone");
        clearFieldError("reg-password", "error-reg-password");
    }

    // Attach real-time clear on input
    ["reg-username", "reg-email", "reg-phone", "reg-password"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("input", function () {
                clearFieldError(id, "error-" + id);
            });
        }
    });

    // ----------------------------------------------------------------------
    // Registration Submission with Strict Validations
    // ----------------------------------------------------------------------
    formRegister.addEventListener("submit", function (e) {
        e.preventDefault();
        clearAllRegisterErrors();

        const username = document.getElementById("reg-username").value.trim();
        const email = document.getElementById("reg-email").value.trim();
        const phone = document.getElementById("reg-phone").value.trim();
        const password = document.getElementById("reg-password").value;

        const selectedRadio = document.querySelector('input[name="heroClass"]:checked');
        const heroClass = selectedRadio ? selectedRadio.value : "Scholar";
        const meta = CLASS_METADATA[heroClass] || { icon: "📜", perk: "Focus" };

        let hasError = false;

        // 1. Username validation
        if (!username) {
            setFieldError("reg-username", "error-reg-username", "Hero name is required.");
            hasError = true;
        } else if (username.length < 3) {
            setFieldError("reg-username", "error-reg-username", "Hero name must be at least 3 characters long.");
            hasError = true;
        } else if (!/^[a-zA-Z0-9_\s-]+$/.test(username)) {
            setFieldError("reg-username", "error-reg-username", "Only letters, numbers, spaces, and hyphens allowed.");
            hasError = true;
        }

        // 2. Email validation
        if (!email) {
            setFieldError("reg-email", "error-reg-email", "Email address is required.");
            hasError = true;
        } else if (!emailRegex.test(email)) {
            setFieldError("reg-email", "error-reg-email", "Please enter a valid email format (e.g., hero@aether.realm).");
            hasError = true;
        }

        // 3. Phone number validation
        const digitsOnly = phone.replace(/\D/g, "");
        if (!phone) {
            setFieldError("reg-phone", "error-reg-phone", "Phone number is required.");
            hasError = true;
        } else if (digitsOnly.length < 10 || digitsOnly.length > 13 || !phoneRegex.test(phone)) {
            setFieldError("reg-phone", "error-reg-phone", "Please enter a valid 10-digit phone number.");
            hasError = true;
        }

        // 4. Password validation
        if (!password) {
            setFieldError("reg-password", "error-reg-password", "Password is required.");
            hasError = true;
        } else if (password.length < 6) {
            setFieldError("reg-password", "error-reg-password", "Secret rune / password must be at least 6 characters.");
            hasError = true;
        }

        if (hasError) {
            showToast("Validation Error", "Please correct the highlighted fields before summoning your hero.", "⚠️");
            return;
        }

        try {
            const newUser = window.AetherStorage.registerUser({
                username: username,
                email: email,
                phone: phone,
                heroName: username,
                heroClass: heroClass,
                avatar: meta.icon,
                perk: meta.perk,
                password: password
            });

            showToast("Hero Summoned!", `Hail ${newUser.heroName}, the new ${newUser.heroClass}!`, meta.icon);
            refreshSessionBanner();
            if (typeof renderHeader === "function") renderHeader();

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1400);
        } catch (err) {
            if (err.message.includes("name")) {
                setFieldError("reg-username", "error-reg-username", err.message);
            } else if (err.message.includes("email")) {
                setFieldError("reg-email", "error-reg-email", err.message);
            }
            showToast("Summoning Failed", err.message, "❌");
        }
    });

    // ----------------------------------------------------------------------
    // Guest Play
    // ----------------------------------------------------------------------
    btnGuestPlay.addEventListener("click", function () {
        window.AetherStorage.loginAsGuest();
        showToast("Guest Session", "Embarked as a Guest Adventurer. Your quests will still save locally!", "⚡");
        refreshSessionBanner();
        if (typeof renderHeader === "function") renderHeader();

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000);
    });

    // ----------------------------------------------------------------------
    // Logout
    // ----------------------------------------------------------------------
    if (btnPortalLogout) {
        btnPortalLogout.addEventListener("click", function () {
            window.AetherStorage.logoutUser();
            showToast("Farewell Hero", "You have stepped back through the portal.", "👋");
            refreshSessionBanner();
            if (typeof renderHeader === "function") renderHeader();
        });
    }
});
