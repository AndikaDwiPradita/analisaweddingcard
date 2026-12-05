/* ========================================
   Modern Black Wedding Invitation - JS
   ======================================== */

const app = {};

// -------------------------------------------------
// Supabase Client (disabled - using localStorage fallback)
// -------------------------------------------------
const SUPABASE_URL = 'https://zzwfjoalqbqznlvzdpkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_dh9Hicf34yE-blT94nPODw_8ZLLE3AQ';
let supabase = null; // explicitly null to avoid "already declared" errors

// -------------------------------------------------
// Loading
// -------------------------------------------------
app.initLoading = function () {
  const loading = document.getElementById('loading');
  const bar = document.querySelector('.loader-bar');

  let progress = 0;
  const interval = setInterval(() => {
    progress += 10;
    if (bar) bar.style.width = progress + '%';
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        if (loading) {
          loading.style.opacity = '0';
          setTimeout(() => {
            loading.style.display = 'none';
            const welcome = document.getElementById('welcome');
            const mainWrapper = document.getElementById('main-wrapper');
            if (welcome) welcome.classList.remove('hidden');
            if (mainWrapper) mainWrapper.classList.add('hidden');
            app.initAudio();
          }, 500);
        }
      }, 400);
    }
  }, 100);
};

// -------------------------------------------------
// Audio
// -------------------------------------------------
app.initAudio = function () {
  const audio = document.getElementById('bgAudio');
  const btn = document.getElementById('btnMusicFixed');
  const icon = btn ? btn.querySelector('i') : null;

  if (!audio || !btn) return;

  btn.classList.remove('d-none');

  function playOnce() {
    audio.play().catch(() => {});
    document.removeEventListener('click', playOnce);
    document.removeEventListener('touchstart', playOnce);
    app.updateIcon(btn);
  }
  document.addEventListener('click', playOnce);
  document.addEventListener('touchstart', playOnce);

  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
    app.updateIcon(btn);
  });
};

app.toggleMusic = function () {
  const audio = document.getElementById('bgAudio');
  const btn = document.getElementById('btnMusicFixed');
  if (!audio || !btn) return;
  if (audio.paused) {
    audio.play();
  } else {
    audio.pause();
  }
  app.updateIcon(btn);
};

app.updateIcon = function (btn) {
  const audio = document.getElementById('bgAudio');
  const icon = btn ? btn.querySelector('i') : null;
  if (!icon || !audio) return;
  icon.className = audio.paused ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-up';
};

// -------------------------------------------------
// Guestbook (LocalStorage fallback - no Supabase required)
// -------------------------------------------------
app.initGuestbook = function () {
  const form = document.querySelector('.guestbook-form');
  const nameInput = document.getElementById('gbName');
  const messageInput = document.getElementById('gbMessage');
  const list = document.getElementById('gbList');
  if (!form || !list) return;

  // Load messages from localStorage
  app.renderMessages = function (messages) {
    list.innerHTML = '';
    messages.slice().reverse().forEach((msg) => {
      const el = document.createElement('div');
      el.className = 'gb-message';
      const presenceBadge = msg.presence === 'hadir' 
        ? '<span class="presence-badge presence-hadir">✓ Hadir</span>'
        : '<span class="presence-badge presence-tidak-hadir">✗ Belum Hadir</span>';
      const time = msg.created_at ? new Date(msg.created_at).toLocaleString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      }) : '';
      el.innerHTML = `
        <div class="gb-header">
          <strong>${msg.name}</strong> ${presenceBadge}
          ${time ? '<span class="gb-time">' + time + '</span>' : ''}
        </div>
        <p>${msg.message}</p>
      `;
      list.appendChild(el);
    });
  };

  // Save messages to localStorage
  app.saveMessages = function () {
    const stored = localStorage.getItem('wedding_messages');
    let messages = [];
    if (stored) {
      try { messages = JSON.parse(stored); } catch (e) { messages = []; }
    }
    return messages;
  };

  // Load initial messages
  const storedMessages = app.saveMessages();
  app.renderMessages(storedMessages);

  app.escapeHtml = function (text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await app.sendMessage();
  });

  app.sendMessage = function () {
    const name = nameInput.value.trim();
    const presenceInput = document.getElementById('gbPresence');
    const presence = presenceInput ? presenceInput.value : 'hadir';
    const message = messageInput.value.trim();
    if (!name || !message) { alert('Nama dan ucapan harus diisi.'); return; }

    // Save to localStorage
    const messages = app.saveMessages();
    messages.push({ name, presence, message, created_at: new Date().toISOString() });
    localStorage.setItem('wedding_messages', JSON.stringify(messages));

    // Render immediately
    app.renderMessages(messages);

    nameInput.value = '';
    messageInput.value = '';
    alert('Ucapan dan doa Anda telah dikirim.');
  };
};

// -------------------------------------------------
// Copy
// -------------------------------------------------
app.initCopy = function () {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      navigator.clipboard.writeText(text).then(() => {
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Disalin';
        setTimeout(() => { btn.innerHTML = original; }, 1500);
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'absolute'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy');
        document.body.removeChild(ta);
        alert('Teks disalin: ' + text);
      });
    });
  });
};

// -------------------------------------------------
// Smooth Scroll
// -------------------------------------------------
app.initSmoothScroll = function () {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navbarHeight = document.getElementById('navbar')?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight - 10;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });
};

// -------------------------------------------------
// Gallery Slider
// -------------------------------------------------
app.initSlider = function () {
  const slider = document.getElementById('gallerySlider');
  const track = slider ? slider.querySelector('.slider-track') : null;
  const dotsContainer = document.getElementById('sliderDots');
  const slides = document.querySelectorAll('.slider-slide');
  if (!track || !dotsContainer || !slides.length) return;

  let current = 0;
  const total = slides.length;
  let autoplayInterval;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Slide ' + (i + 1));
    dot.addEventListener('click', () => { app.goToSlide(i); app.resetAutoplay(); });
    dotsContainer.appendChild(dot);
  });
  const dots = document.querySelectorAll('.slider-dot');

  app.goToSlide = function (index) {
    current = index;
    track.style.transform = 'translateX(-' + current * 100 + '%)';
    dots.forEach((d, j) => d.classList.toggle('active', j === current));
  };

  app.nextSlide = function () { app.goToSlide((current + 1) % total); };
  app.prevSlide = function () { app.goToSlide((current - 1 + total) % total); };

  function startAutoplay() { autoplayInterval = setInterval(app.nextSlide, 4000); }
  function resetAutoplay() { clearInterval(autoplayInterval); startAutoplay(); }

  slider.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
  slider.addEventListener('mouseleave', startAutoplay);
  startAutoplay();
};

// -------------------------------------------------
// Open Invitation
// -------------------------------------------------
app.openInvitation = function () {
  const welcome = document.getElementById('welcome');
  const mainWrapper = document.getElementById('main-wrapper');
  if (welcome) welcome.classList.add('hidden');
  if (mainWrapper) mainWrapper.classList.remove('hidden');
  const audio = document.getElementById('bgAudio');
  if (audio) audio.play().catch(() => {});
};

// -------------------------------------------------
// Expose to window
// -------------------------------------------------
window.app = app;
window.openModal = app.openModal;
window.closeModal = app.closeModal;
window.downloadModal = app.downloadModal;
window.nextSlide = app.nextSlide;
window.prevSlide = app.prevSlide;
window.openInvitation = app.openInvitation;
window.sendMessage = app.sendMessage;

// -------------------------------------------------
// Init
// -------------------------------------------------
function init() {
  app.initLoading();
  app.initModal();
  app.initAudio();
  app.initCountdown();
  app.initSlider();
  app.initGuestbook();
  app.initCopy();
  app.initSmoothScroll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}