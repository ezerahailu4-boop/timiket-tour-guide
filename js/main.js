/* ═══════════════════════════════════
   TIMKAT TOURS — MAIN JS
═══════════════════════════════════ */

// ─── LOADER ───────────────────────
window.addEventListener('load', () => {
  const prog = document.getElementById('loaderProgress');
  if (!prog) return;
  let w = 0;
  function step() {
    w = Math.min(w + 7 + Math.random() * 12, 100);
    prog.style.width = w + '%';
    if (w < 100) {
      window.requestAnimationFrame(step);
    } else {
      setTimeout(() => {
        document.getElementById('loader')?.classList.add('hidden');
        document.body.classList.add('page-fade');
      }, 180);
    }
  }
  step();
});

// ─── CURSOR ───────────────────────
const cursorEl = document.getElementById('cursor');
const trailEl = document.getElementById('cursorTrail');
let mx = 0, my = 0, tx = 0, ty = 0;
if (cursorEl) {
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursorEl.style.left = mx + 'px';
    cursorEl.style.top = my + 'px';
  });
  function animTrail() {
    tx += (mx - tx) * 0.15;
    ty += (my - ty) * 0.15;
    trailEl.style.left = tx + 'px';
    trailEl.style.top = ty + 'px';
    requestAnimationFrame(animTrail);
  }
  animTrail();
  document.querySelectorAll('a,button,.tour-card,.dest-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

// ─── HEADER SCROLL ─────────────────
const header = document.getElementById('header');
const backTop = document.getElementById('backTop');
window.addEventListener('scroll', () => {
  if (header) {
    if (window.scrollY > 60) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  if (backTop) {
    if (window.scrollY > 400) backTop.classList.add('show');
    else backTop.classList.remove('show');
  }
});

function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

// ─── SEARCH ───────────────────────
function toggleSearch() {
  const bar = document.getElementById('searchBar');
  if (!bar) return;
  bar.classList.toggle('open');
  if (bar.classList.contains('open')) document.getElementById('searchInput')?.focus();
}

function doSearch(q) {
  const resultsEl = document.getElementById('searchResults');
  if (!resultsEl) return;
  if (!q.trim()) { resultsEl.innerHTML = ''; return; }
  const found = TOURS.filter(t => t.name.toLowerCase().includes(q.toLowerCase()) || t.destination.toLowerCase().includes(q.toLowerCase()) || t.type.toLowerCase().includes(q.toLowerCase()));
  resultsEl.innerHTML = found.map(t =>
    `<div class="search-result-item" onclick="window.location.href='tour-detail.html?id=${t.id}'">${t.name} <span style="opacity:0.5">— ${t.destination}</span></div>`
  ).join('') || `<div class="search-result-item">No results for "${q}"</div>`;
}

// ─── LOGIN MODAL & AUTH ───────────
function getLoggedInUser() {
  try { return JSON.parse(localStorage.getItem('timkat_user') || 'null'); } catch { return null; }
}

function setLoginState() {
  const user = getLoggedInUser();
  const trigger = document.getElementById('loginTrigger');
  if (trigger) {
    trigger.textContent = user ? `Hi, ${user.name.split(' ')[0]}` : 'Log In';
    trigger.classList.toggle('logged-in', !!user);
  }
  if (user) {
    const existing = document.getElementById('loginStatus');
    if (existing) existing.textContent = `Welcome back, ${user.name}!`;    
  }
}

function openLoginModal() {
  const overlay = document.getElementById('loginModalOverlay');
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  document.getElementById('loginEmail')?.focus();
}

function closeLoginModal(e) {
  if (e && e.target && e.target.id !== 'loginModalOverlay') return;
  const overlay = document.getElementById('loginModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  clearLoginStatus();
}

function clearLoginStatus() {
  const status = document.getElementById('loginStatus');
  if (status) status.textContent = '';
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail')?.value?.trim();
  const password = document.getElementById('loginPassword')?.value;
  const remember = document.getElementById('loginRemember')?.checked;
  const status = document.getElementById('loginStatus');

  if (!email || !password) {
    if (status) status.textContent = 'Please enter both email and password.';
    return;
  }
  if (status) status.textContent = 'Authenticating...';
  const btn = document.getElementById('loginSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Loading…'; }

  // Simulate fast login; in real setup replace with API call
  setTimeout(() => {
    const user = { name: 'Alem Tesfaye', email, token: 'tk_' + Date.now().toString(16) };
    localStorage.setItem('timkat_user', JSON.stringify(user));
    if (!remember) sessionStorage.setItem('timkat_session', JSON.stringify({ email }));

    if (status) status.textContent = 'Login successful ✨';
    setLoginState();
    if (btn) { btn.disabled = false; btn.textContent = 'Continue'; }
    setTimeout(() => closeLoginModal(), 500);
    showToast('Logged in successfully!', 'success');
  }, 420);
}

function handleLoginTrigger() {
  const user = getLoggedInUser();
  if (user) {
    if (confirm('You are already signed in. Log out now?')) {
      logoutUser();
    }
  } else {
    openLoginModal();
  }
}

function logoutUser() {
  localStorage.removeItem('timkat_user');
  sessionStorage.removeItem('timkat_session');
  setLoginState();
  showToast('Signed out. See you again soon!', 'success');
}

// Close login modal with ESC key + logout shortcut
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLoginModal();
  }
  if (e.key === 'l' && e.ctrlKey && e.shiftKey) {
    logoutUser();
  }
});

// ─── MOBILE NAV ───────────────────
function toggleMobileNav() {
  document.getElementById('mobileNav')?.classList.toggle('open');
  document.getElementById('mobileOverlay')?.classList.toggle('open');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('videoModal')?.classList.remove('open');
    document.getElementById('mobileNav')?.classList.remove('open');
    document.getElementById('mobileOverlay')?.classList.remove('open');
    document.getElementById('searchBar')?.classList.remove('open');
  }
});

// ─── HERO SLIDES ──────────────────
let slideIdx = 0;
const slides = document.querySelectorAll('.hero-slide');
const dots = document.querySelectorAll('.slide-dot');
function goSlide(n) {
  slides.forEach(s => s.classList.remove('active'));
  dots.forEach(d => d.classList.remove('active'));
  slideIdx = n;
  slides[n]?.classList.add('active');
  dots[n]?.classList.add('active');
}
if (slides.length > 0) {
  setInterval(() => goSlide((slideIdx + 1) % slides.length), 6000);
}

// ─── QUICK SEARCH ─────────────────
function doQuickSearch() {
  const dest = document.getElementById('qsDest')?.value;
  const type = document.getElementById('qsType')?.value;
  const dur  = document.getElementById('qsDur')?.value;
  let url = 'tours.html?';
  if (dest) url += `dest=${encodeURIComponent(dest)}&`;
  if (type) url += `type=${encodeURIComponent(type)}&`;
  if (dur)  url += `dur=${encodeURIComponent(dur)}&`;
  window.location.href = url;
}

// ─── RENDER FEATURED TOURS ────────
function renderFeaturedTours() {
  const el = document.getElementById('featuredToursGrid');
  if (!el) return;
  const featured = TOURS.slice(0, 6);
  el.innerHTML = featured.map(renderTourCard).join('');
  updateWishlistIcons();
}

function renderAllTours(filtered) {
  const el = document.getElementById('toursGrid');
  if (!el) return;
  const list = filtered || TOURS;
  el.innerHTML = list.length ? list.map(renderTourCard).join('') : '<p style="color:var(--text-mid);grid-column:1/-1;text-align:center;padding:60px">No tours found matching your filters.</p>';
  updateWishlistIcons();
}

function renderTourCard(t) {
  const wishlist = getWishlist();
  const inWl = wishlist.includes(t.id);
  return `
  <div class="tour-card">
    <div class="tc-img-wrap">
      <img class="tc-img" src="${t.img}" alt="${t.name}" loading="lazy">
      <div class="tc-img-overlay"></div>
      <span class="tc-badge">${t.badge}</span>
      <div class="tc-rating">★ ${t.rating} (${t.reviews})</div>
      <button class="tc-wishlist ${inWl ? 'active' : ''}" onclick="toggleWishlist(${t.id}, this)" title="Save to wishlist">${inWl ? '♥' : '♡'}</button>
    </div>
    <div class="tc-body">
      <div class="tc-meta">
        <span>⏱ ${t.duration}</span>
        <span>👥 ${t.group}</span>
        <span>⚡ ${t.difficulty}</span>
        <span>📍 ${t.destination}</span>
      </div>
      <h3 class="tc-name">${t.name}</h3>
      <p class="tc-desc">${t.desc}</p>
      <div class="tc-footer">
        <div class="tc-price">$${t.price.toLocaleString()}<span> / person</span></div>
        <div class="tc-actions">
          <a href="tour-detail.html?id=${t.id}" class="tc-detail-btn">Details</a>
          <a href="booking.html?tour=${t.id}" class="tc-btn">Book Now</a>
        </div>
      </div>
    </div>
  </div>`;
}

// ─── DESTINATIONS ─────────────────
function renderDestinations() {
  const el = document.getElementById('destScroller');
  if (!el) return;
  el.innerHTML = DESTINATIONS.map(d => `
  <div class="dest-card-scroll" onclick="window.location.href='destinations.html'">
    <img src="${d.img}" alt="${d.name}" loading="lazy">
    <div class="dest-card-overlay">
      <div class="dcs-name">${d.name}</div>
      <div class="dcs-count">${d.tours} tours available</div>
      <div class="dcs-explore">Explore →</div>
    </div>
  </div>`).join('');
}

function renderDestinationsFull() {
  const el = document.getElementById('destFullGrid');
  if (!el) return;
  el.innerHTML = DESTINATIONS.map((d, i) => `
  <div class="dest-card${i === 0 ? ' dest-card-featured' : ''}" style="grid-column:${i === 0 ? 'span 2' : 'span 1'}">
    <img src="${d.img}" alt="${d.name}" loading="lazy">
    <div class="dest-overlay">
      <div class="dest-name">${d.name}</div>
      <div class="dest-region">📍 ${d.region}</div>
      <p class="dest-card-desc">${d.desc}</p>
      <div class="dest-explore">Explore ${d.tours} Tours →</div>
    </div>
  </div>`).join('');
}

// ─── TESTIMONIALS ─────────────────
let testiOffset = 0;
function renderTestimonials() {
  const el = document.getElementById('testiGrid');
  if (!el) return;
  const items = [0, 1, 2].map(i => TESTIMONIALS[(testiOffset + i) % TESTIMONIALS.length]);
  el.innerHTML = items.map(t => `
  <div class="testi-card">
    <div class="testi-stars">${'★'.repeat(t.stars)}</div>
    <p class="testi-quote">"${t.quote}"</p>
    <div class="testi-author">
      <div class="testi-avatar"><img src="${t.img}" alt="${t.name}" loading="lazy"></div>
      <div>
        <div class="testi-name">${t.name}</div>
        <div class="testi-loc">${t.location} · ${t.tour}</div>
      </div>
    </div>
  </div>`).join('');
}

function slideTestis(dir) {
  testiOffset = (testiOffset + dir + TESTIMONIALS.length) % TESTIMONIALS.length;
  renderTestimonials();
}

// ─── GUIDES ───────────────────────
function renderGuides() {
  const el = document.getElementById('guidesGrid');
  if (!el) return;
  el.innerHTML = GUIDES.map(g => `
  <div class="guide-card">
    <div class="guide-img"><img src="${g.img}" alt="${g.name}" loading="lazy"></div>
    <div class="guide-body">
      <h3 class="guide-name">${g.name}</h3>
      <div class="guide-role">${g.role}</div>
      <p class="guide-bio">${g.bio}</p>
      <div class="guide-langs">${g.langs.map(l => `<span class="guide-lang">${l}</span>`).join('')}</div>
      <div class="guide-stats">
        <div class="guide-stat"><strong>★ ${g.rating}</strong><span>Rating</span></div>
        <div class="guide-stat"><strong>${g.tours}+</strong><span>Tours</span></div>
        <div class="guide-stat"><strong>${g.years} yrs</strong><span>Experience</span></div>
      </div>
    </div>
  </div>`).join('');
}

// ─── WISHLIST ─────────────────────
function getWishlist() {
  try { return JSON.parse(localStorage.getItem('timkat_wishlist') || '[]'); } catch { return []; }
}
function saveWishlist(wl) {
  localStorage.setItem('timkat_wishlist', JSON.stringify(wl));
  const cnt = document.getElementById('wishlistCount');
  if (cnt) cnt.textContent = wl.length || '';
}
function toggleWishlist(id, btn) {
  let wl = getWishlist();
  if (wl.includes(id)) {
    wl = wl.filter(x => x !== id);
    if (btn) { btn.classList.remove('active'); btn.textContent = '♡'; }
    showToast('Removed from wishlist');
  } else {
    wl.push(id);
    if (btn) { btn.classList.add('active'); btn.textContent = '♥'; }
    showToast('Added to wishlist ♥', 'success');
  }
  saveWishlist(wl);
}
function updateWishlistIcons() {
  const wl = getWishlist();
  const cnt = document.getElementById('wishlistCount');
  if (cnt) cnt.textContent = wl.length || '';
}
function renderWishlist() {
  const grid = document.getElementById('wishlistGrid');
  const empty = document.getElementById('wishlistEmpty');
  if (!grid) return;
  const wl = getWishlist();
  const tours = TOURS.filter(t => wl.includes(t.id));
  if (!tours.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
  } else {
    grid.innerHTML = tours.map(renderTourCard).join('');
    if (empty) empty.style.display = 'none';
    updateWishlistIcons();
  }
}

// ─── TOUR DETAIL ──────────────────
function renderTourDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const t = TOURS.find(x => x.id === id);
  const el = document.getElementById('tourDetailContent');
  if (!el || !t) {
    if (el) el.innerHTML = '<section class="section"><h2>Tour not found.</h2><a href="tours.html" class="btn-primary-lg">← Back to Tours</a></section>';
    return;
  }
  document.title = `${t.name} — Timkat Tours`;
  el.innerHTML = `
  <div class="page-hero" style="background-image:url('${t.img}')">
    <div class="page-hero-overlay"></div>
    <div class="page-hero-content">
      <div class="section-eyebrow" style="color:var(--gold-light)">${t.type.charAt(0).toUpperCase() + t.type.slice(1)} · ${t.destination}</div>
      <h1 class="page-hero-title">${t.name}</h1>
      <p>★ ${t.rating} · ${t.reviews} reviews · ${t.duration} · ${t.difficulty}</p>
    </div>
  </div>
  <section class="section">
    <div class="tour-detail-grid">
      <div>
        <div class="section-eyebrow">About This Tour</div>
        <h2 class="section-title">${t.name}</h2>
        <p class="section-desc" style="max-width:100%;margin-bottom:32px">${t.longDesc}</p>
        <h3 style="font-family:'Cormorant Garamond',serif;font-size:26px;margin-bottom:16px;color:var(--earth)">Tour Highlights</h3>
        <ul style="list-style:none;margin-bottom:40px">
          ${t.highlights.map(h => `<li style="padding:8px 0;border-bottom:1px solid var(--border);font-size:14.5px;color:var(--text-mid);display:flex;align-items:center;gap:12px"><span style="color:var(--gold)">✓</span>${h}</li>`).join('')}
        </ul>
        <h3 style="font-family:'Cormorant Garamond',serif;font-size:26px;margin-bottom:16px;color:var(--earth)">Day-by-Day Itinerary</h3>
        ${t.itinerary.map(d => `
        <div class="itinerary-day">
          <div class="day-num">Day ${d.day}</div>
          <h4>${d.title}</h4>
          <p>${d.desc}</p>
        </div>`).join('')}
        <h3 style="font-family:'Cormorant Garamond',serif;font-size:26px;margin:40px 0 16px;color:var(--earth)">What's Included</h3>
        <div class="tour-includes">${t.includes.map(i => `<div class="include-item"><span class="include-icon">${i.split(' ')[0]}</span>${i.split(' ').slice(1).join(' ')}</div>`).join('')}</div>
      </div>
      <div style="position:sticky;top:100px">
        <div style="background:var(--white);border:1.5px solid var(--border);border-radius:var(--radius);padding:32px;box-shadow:var(--shadow)">
          <div style="font-family:'Cormorant Garamond',serif;font-size:36px;font-weight:700;color:var(--gold-dark);margin-bottom:4px">$${t.price.toLocaleString()}</div>
          <div style="font-size:13px;color:var(--text-light);margin-bottom:24px">per person · 20% deposit to book</div>
          <div style="margin-bottom:20px;font-size:14px;color:var(--text-mid)">
            <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)"><span>Duration</span><strong>${t.duration}</strong></div>
            <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)"><span>Group Size</span><strong>${t.group}</strong></div>
            <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)"><span>Difficulty</span><strong>${t.difficulty}</strong></div>
            <div style="display:flex;justify-content:space-between;padding:10px 0"><span>Rating</span><strong>★ ${t.rating} (${t.reviews} reviews)</strong></div>
          </div>
          <a href="booking.html?tour=${t.id}" class="btn-primary-lg" style="width:100%;justify-content:center;margin-bottom:12px">Book This Tour →</a>
          <button onclick="toggleWishlist(${t.id}, this)" class="btn-outline" style="width:100%;justify-content:center">♡ Save to Wishlist</button>
          <div style="margin-top:24px;padding-top:24px;border-top:1px solid var(--border)">
            <div style="font-size:12px;color:var(--text-light);margin-bottom:12px;text-transform:uppercase;letter-spacing:1px;font-weight:700">Need Help?</div>
            <div style="font-size:14px;color:var(--text-mid)">📞 +251 911 234 567</div>
            <div style="font-size:14px;color:var(--text-mid);margin-top:6px">✉️ hello@timkattours.com</div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

// ─── TOURS PAGE FILTERS ───────────
function initToursFilters() {
  const el = document.getElementById('toursGrid');
  if (!el) return;
  const params = new URLSearchParams(window.location.search);
  const paramType = params.get('type') || '';
  if (paramType) {
    document.querySelectorAll('.filter-btn').forEach(b => {
      if (b.dataset.filter === paramType) b.classList.add('active');
      else if (b.dataset.filter === 'all') b.classList.remove('active');
    });
    renderAllTours(TOURS.filter(t => t.type === paramType));
  } else {
    renderAllTours();
  }
}

function filterTours(type) {
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === type);
  });
  const filtered = type === 'all' ? TOURS : TOURS.filter(t => t.type === type);
  renderAllTours(filtered);
}

function sortTours(val) {
  let list = [...TOURS];
  if (val === 'price-asc') list.sort((a,b) => a.price - b.price);
  if (val === 'price-desc') list.sort((a,b) => b.price - a.price);
  if (val === 'rating') list.sort((a,b) => b.rating - a.rating);
  if (val === 'duration') list.sort((a,b) => parseInt(a.duration) - parseInt(b.duration));
  renderAllTours(list);
}

// ─── BOOKING ──────────────────────
function initBooking() {
  const params = new URLSearchParams(window.location.search);
  const tourId = parseInt(params.get('tour'));
  if (tourId) {
    const sel = document.getElementById('bookTour');
    if (sel) sel.value = tourId;
    updateBookingPrice();
  }
}

let bookStep = 0;
function nextStep(n) {
  const next = bookStep + n;
  if (next < 0 || next > 3) return;
  // Basic validation
  if (n > 0 && bookStep === 0) {
    const tour = document.getElementById('bookTour')?.value;
    if (!tour) { showToast('Please select a tour', 'error'); return; }
  }
  if (n > 0 && bookStep === 1) {
    const fn = document.getElementById('bFirstName')?.value;
    const ln = document.getElementById('bLastName')?.value;
    const em = document.getElementById('bEmail')?.value;
    if (!fn || !ln || !em) { showToast('Please fill all required fields', 'error'); return; }
  }
  if (n > 0 && bookStep === 2) {
    renderBookingSummary();
  }
  bookStep = next;
  document.querySelectorAll('.booking-step-content').forEach((s, i) => {
    s.classList.toggle('active', i === bookStep);
    s.style.display = i === bookStep ? 'block' : 'none';
  });
  document.querySelectorAll('.bstep').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i < bookStep) s.classList.add('done');
    if (i === bookStep) s.classList.add('active');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderBookingSummary() {
  const tourSel = document.getElementById('bookTour');
  const tourOpt = tourSel?.options[tourSel.selectedIndex];
  const tour = tourOpt?.value ? (tourOpt.text.split('(')[0].trim()) : 'No tour selected';
  const group = document.getElementById('bookGroup')?.value || '2';
  const date = document.getElementById('bookDate')?.value || 'TBD';
  const fname = document.getElementById('bFirstName')?.value || '';
  const lname = document.getElementById('bLastName')?.value || '';
  const email = document.getElementById('bEmail')?.value || '';
  const price = parseInt(tourOpt?.dataset.price || 0);
  const total = price * parseInt(group);
  const deposit = Math.round(total * 0.2);
  const sum = document.getElementById('bookingSummary');
  if (sum) {
    sum.innerHTML = `
      <h4 style="font-family:'Cormorant Garamond',serif;font-size:22px;margin-bottom:20px">Booking Summary</h4>
      <div class="bs-row"><span>Tour</span><span>${tour}</span></div>
      <div class="bs-row"><span>Guest Name</span><span>${fname} ${lname}</span></div>
      <div class="bs-row"><span>Email</span><span>${email}</span></div>
      <div class="bs-row"><span>Travel Date</span><span>${date}</span></div>
      <div class="bs-row"><span>Group Size</span><span>${group} people</span></div>
      <div class="bs-row"><span>Deposit (20%)</span><span style="color:var(--gold-dark)">$${deposit.toLocaleString()}</span></div>
      <div class="bs-row" style="font-size:18px;font-weight:700"><span>Total</span><span>$${total.toLocaleString()}</span></div>`;
  }
}

function updateBookingPrice() {
  const tourSel = document.getElementById('bookTour');
  const tourOpt = tourSel?.options[tourSel.selectedIndex];
  const price = parseInt(tourOpt?.dataset.price || 0);
  const group = parseInt(document.getElementById('bookGroup')?.value || 1);
  const accom = parseFloat(document.getElementById('bookAccom')?.value || 1.3);
  const guide = parseInt(document.getElementById('bookGuide')?.value || 0);
  const priceEl = document.getElementById('pePrice');
  const priceEl2 = document.getElementById('pePrice2');
  if (!price) {
    if (priceEl) priceEl.textContent = 'Select a tour to see pricing';
    if (priceEl2) priceEl2.textContent = 'Select a tour first';
    return;
  }
  const base = Math.round(price * accom);
  const total = (base + guide) * group;
  const deposit = Math.round(total * 0.2);
  const html = `$${total.toLocaleString()} total · <span style="font-size:16px;font-weight:400">$${deposit.toLocaleString()} deposit now</span>`;
  if (priceEl) priceEl.innerHTML = html;
  if (priceEl2) priceEl2.innerHTML = html;
}

function submitBooking() {
  const agree = document.getElementById('agreeTerms')?.checked;
  const privacy = document.getElementById('agreePrivacy')?.checked;
  if (!agree || !privacy) { showToast('Please agree to terms and privacy policy', 'error'); return; }
  const btn = document.getElementById('submitBtn');
  if (btn) { btn.textContent = 'Processing…'; btn.disabled = true; }
  setTimeout(() => {
    document.querySelectorAll('.booking-step-content').forEach(s => { s.style.display = 'none'; s.classList.remove('active'); });
    const succ = document.getElementById('bookSuccess');
    if (succ) { succ.style.display = 'block'; succ.classList.add('active'); }
    const ref = document.getElementById('bookingRef');
    if (ref) ref.textContent = 'TK-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    document.querySelectorAll('.bstep').forEach(s => { s.classList.remove('active'); s.classList.add('done'); });
    showToast('🎉 Booking confirmed! Check your email.', 'success');

    // Save to admin bookings
    saveBookingToAdmin();
  }, 1800);
}

function saveBookingToAdmin() {
  const bookings = JSON.parse(localStorage.getItem('timkat_bookings') || '[]');
  const tourSel = document.getElementById('bookTour');
  const tourOpt = tourSel?.options[tourSel.selectedIndex];
  const booking = {
    id: 'TK-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
    date: new Date().toISOString(),
    tour: tourOpt?.text?.split('(')[0]?.trim() || 'Unknown',
    name: `${document.getElementById('bFirstName')?.value || ''} ${document.getElementById('bLastName')?.value || ''}`.trim(),
    email: document.getElementById('bEmail')?.value || '',
    phone: document.getElementById('bPhone')?.value || '',
    travelDate: document.getElementById('bookDate')?.value || '',
    group: document.getElementById('bookGroup')?.value || '2',
    price: parseInt(tourOpt?.dataset.price || 0) * parseInt(document.getElementById('bookGroup')?.value || 1),
    status: 'Pending',
  };
  bookings.unshift(booking);
  localStorage.setItem('timkat_bookings', JSON.stringify(bookings));
}

// ─── NEWSLETTER ───────────────────
function subscribeNewsletter(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.textContent = '✓ Subscribed!';
  btn.style.background = '#166534';
  btn.disabled = true;
  showToast('Welcome to the Timkat community! 🇪🇹', 'success');
}

// ─── TOAST ────────────────────────
function showToast(msg, type = '') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3500);
}

// ─── VIDEO ────────────────────────
function playVideo() { document.getElementById('videoModal')?.classList.add('open'); }
function closeVideo(e) {
  if (!e || e.target === document.getElementById('videoModal'))
    document.getElementById('videoModal')?.classList.remove('open');
}

// ─── COOKIE ───────────────────────
function showCookieBanner() {
  if (!localStorage.getItem('timkat_cookies'))
    setTimeout(() => document.getElementById('cookieBanner')?.classList.add('show'), 2000);
}
function acceptCookies(accepted) {
  localStorage.setItem('timkat_cookies', accepted ? 'accepted' : 'declined');
  document.getElementById('cookieBanner')?.classList.remove('show');
  if (accepted) showToast('Preferences saved. Welcome to Timkat Tours!', 'success');
}

// ─── FAQ ──────────────────────────
function toggleFaq(el) {
  el.parentElement.classList.toggle('open');
}

// ─── CONTACT FORM ─────────────────
function submitContact(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.textContent = 'Sending…';
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = '✓ Message Sent!';
    btn.style.background = '#166534';
    showToast('Thank you! We\'ll reply within 24 hours.', 'success');
    e.target.reset();
  }, 1500);
}

// ─── INTERSECTION OBSERVER ────────
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.tour-card,.testi-card,.guide-card,.dest-card,.value-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  io.observe(el);
});

// Init
showCookieBanner();
updateWishlistIcons();
setLoginState();
