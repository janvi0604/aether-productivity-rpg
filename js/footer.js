// ==========================================================================
// AETHER — FOOTER COMPONENT (js/footer.js)
// Simple, beginner-friendly Vanilla JS to render the Realm Footer
// ==========================================================================

function renderFooter() {
    let footerContainer = document.getElementById("footer-placeholder");
    if (!footerContainer) return;

    footerContainer.innerHTML = `
        <footer class="aether-footer">
            <div class="footer-container">
                <div class="footer-grid">
                    <!-- Brand & Lore Column -->
                    <div class="footer-col">
                        <div class="footer-brand">
                            <span class="footer-icon">🔮</span>
                            <h3 class="footer-title">AETHER</h3>
                        </div>
                        <p class="footer-desc">
                            A gamified fantasy realm transforming your daily tasks, focused study sessions, and timelines into an epic RPG adventure. Master your focus, earn gold coins, and conquer every quest.
                        </p>
                    </div>

                    <!-- Realm Portals Column -->
                    <div class="footer-col">
                        <h4 class="footer-heading">Realm Locations</h4>
                        <ul class="footer-links">
                            <li><a href="index.html">🗺️ Floating World Map</a></li>
                            <li><a href="hub.html">🏰 Aether Central Hub</a></li>
                            <li><a href="quests.html">⚔️ Quest Hall Bounty Board</a></li>
                            <li><a href="study.html">📚 Study Sanctuary & Focus</a></li>
                            <li><a href="planner.html">📅 Daily Adventure Timeline</a></li>
                            <li><a href="shop.html">🛒 Reward Shop Bazaar</a></li>
                            <li><a href="achievements.html">🏆 Hall of Achievements</a></li>
                        </ul>
                    </div>

                    <!-- Realm Rules & Mechanics Column -->
                    <div class="footer-col">
                        <h4 class="footer-heading">Realm Rules & Mechanics</h4>
                        <p class="footer-desc" style="margin-bottom: 12px;">
                            Complete activities and stay consistent to empower your hero. Level up across the realm and claim real-world rewards.
                        </p>
                        <ul class="footer-spec-list">
                            <li><span>• Quests & Tasks:</span> Earn XP and Gold Coins</li>
                            <li><span>• Rank Progression:</span> Accumulate 100 XP to Level Up</li>
                            <li><span>• Merchant Bazaar:</span> Redeem gold for guilt-free leisure</li>
                            <li><span>• Focus Shield:</span> Distraction-free Pomodoro study</li>
                        </ul>
                    </div>
                </div>

                <!-- Footer Bottom Bar -->
                <div class="footer-bottom">
                    <p>© AETHER — Gamified Productivity Realm. All adventurers welcome.</p>
                    <div class="footer-actions">
                        <a href="javascript:window.scrollTo({top: 0, behavior: 'smooth'});" class="footer-action-link">↑ Back to Top</a>
                        <span class="footer-divider">•</span>
                        <a href="index.html" class="footer-action-link">World Map ➔</a>
                    </div>
                </div>
            </div>
        </footer>
    `;
}

// Automatically render when script loads
renderFooter();
