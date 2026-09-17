// ==========================================================================
// AETHER — MAIN WORLD MAP JAVASCRIPT (js/main.js)
// Simple, beginner-friendly Vanilla JS for the World Map homepage
// ==========================================================================

// Display a simple fantasy notification banner
function showToast(title, message, icon) {
    let toast = document.getElementById("toast");
    let toastTitle = document.getElementById("toast-title");
    let toastDesc = document.getElementById("toast-desc");

    if (!toast) return;

    toastTitle.textContent = title;
    toastDesc.textContent = message;

    if (icon) {
        let iconSpan = toast.querySelector(".toast-icon");
        if (iconSpan) iconSpan.textContent = icon;
    }

    // Show the notification
    toast.classList.add("show");

    // Hide after 3.5 seconds
    setTimeout(function() {
        toast.classList.remove("show");
    }, 3500);
}

// Add simple hover sound / micro-interaction feedback to map hotspots
document.addEventListener("DOMContentLoaded", function() {
    // Select all building hotspots on the map
    let hotspots = document.querySelectorAll(".map-hotspot");

    for (let i = 0; i < hotspots.length; i++) {
        // When hovering over a hotspot, enhance its appearance
        hotspots[i].addEventListener("mouseenter", function() {
            let label = this.querySelector(".hotspot-label");
            if (label) {
                label.style.borderColor = "#38bdf8";
            }
        });

        // Reset on mouse leave
        hotspots[i].addEventListener("mouseleave", function() {
            let label = this.querySelector(".hotspot-label");
            if (label) {
                label.style.borderColor = "rgba(255, 255, 255, 0.15)";
            }
        });
    }

    // Friendly greeting on world map
    showToast("Welcome to Aether", "Select any building to begin your productivity adventure!", "🏰");
});
