/* ─── SHARED COMPONENTS ────────────
   Injects header + footer + chat + cookie into every page
   Usage: <script src="../js/shared.js" data-active="tours"><\/script>
───────────────────────────────── */
(function(){
  const sc = document.currentScript;
  const active = sc ? sc.dataset.active : '';
  const base = sc ? sc.src.replace(/js\/shared\.js.*/, '') : '';

  // Helper: relative path from current page depth
  function rel(path) {
    // Check if we're in a subdirectory
    const depth = window.location.pathname.split('/').length - 2;
    if (depth <= 1) return path; // root
    return '../'.repeat(depth - 1) + path;
  }

  const links = [
    ['Home', 'index.html'],
    ['Tours', 'tours.html'],
    ['Destinations', 'destinations.html'],
    ['About', 'about.html'],
    ['Guides', 'guides.html'],
    ['Contact', 'contact.html'],
  ];

  const headerHTML = `
<div id="loader"><div class="loader-inner">
  <svg class="loader-flag" viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="38" stroke="#C8963E" stroke-width="1.5"/><path d="M40 8 L45 22 L60 22 L48 31 L52 45 L40 36 L28 45 L32 31 L20 22 L35 22 Z" fill="#C8963E"/></svg>
  <div class="loader-text">TIMKAT TOURS</div>
  <div class="loader-bar"><div class="loader-progress" id="loaderProgress"></div></div>
</div></div>
<div class="cursor" id="cursor"></div>
<div class="cursor-trail" id="cursorTrail"></div>
<header id="header">
  <div class="header-inner">
    <a class="header-logo" href="index.html">
      <svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="#C8963E" stroke-width="1.5"/><path d="M18 4 L22 14 L32 14 L24 20 L27 30 L18 24 L9 30 L12 20 L4 14 L14 14 Z" fill="#C8963E"/></svg>
      <span class="logo-text">Timkat<em>Tours</em></span>
    </a>
    <nav class="header-nav">
      ${links.map(([label, href]) => `<a href="${href}" class="nav-link${active === href.replace('.html','') ? ' active' : ''}">${label}</a>`).join('')}
    </nav>
    <div class="header-actions">
      <button class="btn-search" onclick="toggleSearch()"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg></button>
      <a href="wishlist.html" class="btn-wishlist"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg><span class="wishlist-count" id="wishlistCount"></span></a>
      <button class="btn-login" id="loginTrigger" onclick="handleLoginTrigger()">Log In</button>
      <a href="booking.html" class="btn-primary-sm">Book Now</a>
    </div>
    <button class="hamburger" onclick="toggleMobileNav()"><span></span><span></span><span></span></button>
  </div>
  <div class="search-bar" id="searchBar">
    <input type="text" id="searchInput" placeholder="Search tours, destinations…" oninput="doSearch(this.value)">
    <div class="search-results" id="searchResults"></div>
  </div>
</header>
<div class="mobile-overlay" id="mobileOverlay" onclick="toggleMobileNav()"></div>
<nav class="mobile-nav" id="mobileNav">
  <button class="mobile-nav-close" onclick="toggleMobileNav()">✕</button>
  <div class="mobile-nav-links">
    ${links.map(([label, href]) => `<a href="${href}">${label}</a>`).join('')}
    <a href="#" onclick="openLoginModal();toggleMobileNav();" class="mobile-cta" style="background-color:rgba(255,255,255,0.1);">Log In</a>
    <a href="booking.html" class="mobile-cta">Book Your Journey</a>
  </div>
</nav>`;

  const chatHTML = `
<div class="login-modal-overlay" id="loginModalOverlay" onclick="closeLoginModal(event)">
  <div class="login-modal" role="dialog" aria-modal="true" aria-labelledby="loginTitle" onclick="event.stopPropagation()">
    <div class="login-modal-header">
      <h3 id="loginTitle">Member Login</h3>
      <button class="login-modal-close" aria-label="Close login" onclick="closeLoginModal()">✕</button>
    </div>
    <div class="login-modal-body">
      <p class="login-note">Fast passwordless experience: enter email and press continue.</p>
      <form id="loginForm" onsubmit="handleLoginSubmit(event)">
        <input class="form-input" type="email" id="loginEmail" placeholder="Email address" required autocomplete="email">
        <input class="form-input" type="password" id="loginPassword" placeholder="Password" required autocomplete="current-password" minlength="6">
        <div class="login-modal-actions">
          <label style="font-size:13px;color:#554F43;"><input type="checkbox" id="loginRemember" style="margin-right:8px">Remember me</label>
          <button class="btn-login-action" id="loginSubmitBtn">Continue</button>
        </div>
      </form>
      <div id="loginStatus" style="font-size:13px;color:var(--text-mid);min-height:22px"></div>
      <p style="font-size:12px;color:var(--text-light);line-height:1.4;margin-top:8px;">Secure encrypted connection · no real data is stored in this demo.</p>
    </div>
  </div>
</div>
<div class="video-modal" id="videoModal" onclick="closeVideo(event)">
  <div class="video-container">
    <button class="video-close" onclick="closeVideo()">✕</button>
    <div class="video-placeholder">
      <div class="vp-icon">▶</div>
      <div class="vp-text">Ethiopia — The Land of Origins</div>
      <div class="vp-sub">A cinematic journey through ancient civilizations and breathtaking landscapes</div>
    </div>
  </div>
</div>
<div class="toast-container" id="toastContainer"></div>
<button class="back-top" id="backTop" onclick="scrollToTop()">↑</button>
<div class="chat-widget" id="chatWidget">
  <div class="chat-window" id="chatWindow">
    <div class="chat-header">
      <div class="chat-avatar">🌍</div>
      <div><strong>Timkat AI Guide</strong><div class="chat-status">● AI Powered</div></div>
      <button onclick="toggleChat()" class="chat-close-btn">✕</button>
    </div>
    <div class="chat-messages" id="chatMessages">
      <div class="chat-msg bot">Selam! 🇪🇹 I'm Tigist, your AI travel guide. Ask me anything about Ethiopia — tours, visas, best time to visit, culture, or anything else!</div>
    </div>
    <div class="chat-typing" id="chatTyping"><span></span><span></span><span></span></div>
    <div class="chat-input-row">
      <input type="text" id="chatInput" placeholder="Ask anything about Ethiopia…">
      <button onclick="sendChat()" class="chat-send-btn"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
    </div>
    <div class="chat-suggestions">
      <button onclick="suggestChat('What are your most popular tours?')">Popular tours</button>
      <button onclick="suggestChat('When is the best time to visit Ethiopia?')">Best time</button>
      <button onclick="suggestChat('How do I get a visa?')">Visa info</button>
    </div>
  </div>
  <button class="chat-btn" onclick="toggleChat()">
    <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    <span class="chat-notif" id="chatNotif">1</span>
  </button>
</div>
<div class="cookie-banner" id="cookieBanner">
  <p>🍪 We use cookies to enhance your experience. <a href="#">Privacy Policy</a></p>
  <div><button class="btn-outline-sm" onclick="acceptCookies(false)">Decline</button><button class="btn-gold-sm" onclick="acceptCookies(true)">Accept All</button></div>
</div>`;

  const footerHTML = `
<footer id="siteFooter">
  <div class="footer-top">
    <div class="footer-brand">
      <a class="footer-logo" href="index.html">
        <svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="#C8963E" stroke-width="1.5"/><path d="M16 4 L20 12 L28 12 L22 18 L24 26 L16 21 L8 26 L10 18 L4 12 L12 12 Z" fill="#C8963E"/></svg>
        <span class="logo-text">Timkat<em>Tours</em></span>
      </a>
      <p>Authentic Ethiopian experiences crafted by locals. The land of origins has been waiting for you.</p>
      <div class="footer-socials"><a href="#">f</a><a href="#">in</a><a href="#">tw</a><a href="#">yt</a></div>
      <div class="footer-flags">🇪🇹 🇺🇸 🇬🇧 🇩🇪 🇫🇷</div>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Tours</div>
      <ul><li><a href="tours.html">All Tours</a></li><li><a href="tours.html?type=cultural">Cultural Tours</a></li><li><a href="tours.html?type=adventure">Adventure Treks</a></li><li><a href="tours.html?type=wildlife">Wildlife Safaris</a></li></ul>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Destinations</div>
      <ul><li><a href="destinations.html">All Destinations</a></li><li><a href="destinations.html">Lalibela</a></li><li><a href="destinations.html">Danakil</a></li><li><a href="destinations.html">Omo Valley</a></li></ul>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Company</div>
      <ul><li><a href="about.html">About Us</a></li><li><a href="guides.html">Our Guides</a></li><li><a href="contact.html">Contact</a></li></ul>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Support</div>
      <ul><li><a href="contact.html">FAQ</a></li><li><a href="#">Visa Info</a></li><li><a href="#">Travel Insurance</a></li><li><a href="#">Terms</a></li><li><a href="admin/index.html" style="color:rgba(200,150,62,0.4);font-size:11px">Admin Panel</a></li></ul>
    </div>
  </div>
  <div class="footer-bottom">
    <p>© 2025 Timkat Tours · Addis Ababa, Ethiopia · All rights reserved</p>
    <div class="footer-bottom-right"><span>ABTA Member</span><span>ATTA Member</span><span>ECT Licensed</span></div>
  </div>
</footer>`;

  // Inject header before body content
  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  // Inject footer/chat at end of body
  document.body.insertAdjacentHTML('beforeend', chatHTML + footerHTML);
})();
