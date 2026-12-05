/* ========================================
   Modern Black Wedding Invitation - JS
   ======================================== */

const app = {};

// -------------------------------------------------
// Supabase Client
// -------------------------------------------------
const SUPABASE_URL = 'https://zzwfjoalqbqznlvzdpkt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_dh9Hicf34yE-blT94nPODw_8ZLLE3AQ';
let supabase = null;

function initSupabase() {
  if (typeof window.supabase !== 'undefined') {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
}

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
// Navbar
// -------------------------------------------------
app.initNavbar = function () {
  const navbar = document.getElementById('navbar');
  const btnMenu = document.getElementById('btnMenu');
  const navList = document.getElementById('navList');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });

  if (btnMenu && navList) {
    btnMenu.addEventListener('click', () => navList.classList.toggle('active'));
    navList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navList.classList.remove('active'));
    });
  }
};

// -------------------------------------------------
// Modal Image
// -------------------------------------------------
app.initModal = function () {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImg');
  const closeBtn = document.querySelector('.modal-close');

  app.openModal = function (img) {
    if (!modal || !modalImg || !img) return;
    const src = img.getAttribute('src') || img.getAttribute('data-src') || '';
    if (!src) return;
    modalImg.setAttribute('src', src);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  app.closeModal = function () {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { modalImg.setAttribute('src', ''); }, 300);
  };

  app.downloadModal = function () {
    const src = modalImg.getAttribute('src');
    if (!src) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = 'foto-undangan.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (closeBtn) closeBtn.addEventListener('click', app.closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) app.closeModal(); });
};

// -------------------------------------------------
// Countdown
// -------------------------------------------------
app.initCountdown = function () {
  const targetDate = new Date('2026-12-27T10:00:00').getTime();
  const ids = {
    day: document.getElementById('cdDay'),
    hour: document.getElementById('cdHour'),
    minute: document.getElementById('cdMinute'),
    second: document.getElementById('cdSecond'),
  };

  function update() {
    const now = new Date().getTime();
    let diff = targetDate - now;
    if (diff < 0) diff = 0;
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);
    const values = [d, h, m, s];
    Object.keys(ids).forEach((key, i) => {
      if (ids[key]) ids[key].textContent = String(values[i]).padStart(2, '0');
    });
  }
  update();
  setInterval(update, 1000);
};

// -------------------------------------------------
// Guestbook (Supabase)
// -------------------------------------------------
app.initGuestbook = function () {
  const form = document.querySelector('.guestbook-form');
  const nameInput = document.getElementById('gbName');
  const messageInput = document.getElementById('gbMessage');
  const list = document.getElementById('gbList');
  if (!form || !list) return;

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
          <strong>${app.escapeHtml(msg.name)}</strong> ${presenceBadge}
          ${time ? '<span class="gb-time">' + time + '</span>' : ''}
        </div>
        <p>${app.escapeHtml(msg.message)}</p>
      `;
      list.appendChild(el);
    });
  };

  app.escapeHtml = function (text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  async function loadMessages() {
    try {
      const { data, error } = await supabase
        .from('rsvps')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      app.renderMessages(data || []);
    } catch (e) {
      console.error('Gagal memuat ucapan:', e);
      list.innerHTML = '<p style="color:#ff6b6b;">Gagal memuat ucapan.</p>';
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await app.sendMessage();
  });

  loadMessages();
};

app.sendMessage = async function () {
  const nameInput = document.getElementById('gbName');
  const presenceInput = document.getElementById('gbPresence');
  const messageInput = document.getElementById('gbMessage');
  if (!nameInput || !messageInput) return;

  const name = nameInput.value.trim();
  const presence = presenceInput ? presenceInput.value : 'hadir';
  const message = messageInput.value.trim();
  if (!name || !message) { alert('Nama dan ucapan harus diisi.'); return; }

  try {
    const { error } = await supabase
      .from('rsvps')
      .insert([{ name, presence, message }]);
    if (error) throw error;

    nameInput.value = '';
    messageInput.value = '';
    alert('Ucapan dan doa Anda telah dikirim.');
    // Reload messages
    const list = document.getElementById('gbList');
    const { data, error: err } = await supabase
      .from('rsvps')
      .select('*')
      .order('created_at', { ascending: false });
    if (!err) app.renderMessages(data || []);
  } catch (e) {
    console.error('Gagal mengirim ucapan:', e);
    alert('Gagal mengirim ucapan. Coba lagi nanti.');
  }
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
  initSupabase();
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
