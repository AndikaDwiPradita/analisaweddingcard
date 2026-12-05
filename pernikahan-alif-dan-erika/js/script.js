/* ========================================
   Modern Black Wedding Invitation - JS
   ======================================== */

const app = {};

// -------------------------------------------------
// Supabase Client
// -------------------------------------------------
const SUPABASE_URL = 'https://zzwfjoalqbqznlvzdpkt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_dh9Hicf34yE-blT94nPODw_8ZLLE3AQ';

// Gunakan nama 'db' agar tidak bentrok dengan global 'window.supabase' dari CDN
let db = null;
if (typeof window.supabase !== 'undefined') {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// -------------------------------------------------
// Guest Name dari Parameter URL (?to=Nama+Tamu)
// -------------------------------------------------
app.initGuestName = function () {
  const params = new URLSearchParams(window.location.search);
  const to = params.get('to');
  if (to) {
    const guestEl = document.getElementById('guest-name');
    const gbName = document.getElementById('gbName');
    if (guestEl) guestEl.textContent = 'Kepada Yth. ' + to;
    if (gbName && !gbName.value) gbName.value = to;
  }
};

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
  if (!audio || !btn) return;

  function playOnce() {
    audio.play().catch(() => {});
    document.removeEventListener('click', playOnce);
    document.removeEventListener('touchstart', playOnce);
    app.updateIcon(btn);
  }
  document.addEventListener('click', playOnce);
  document.addEventListener('touchstart', playOnce);
};

app.toggleMusic = function () {
  const audio = document.getElementById('bgAudio');
  const btn = document.getElementById('btnMusicFixed');
  if (!audio || !btn) return;
  if (audio.paused) {
    audio.play().catch(() => {});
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
// Guestbook & RSVP (Supabase)
// -------------------------------------------------
app.initGuestbook = function () {
  const form = document.querySelector('.guestbook-form');
  const nameInput = document.getElementById('gbName');
  const presenceInput = document.getElementById('gbPresence');
  const countGroup = document.getElementById('gbCountGroup');
  const countInput = document.getElementById('gbCount');
  const messageInput = document.getElementById('gbMessage');
  const submitBtn = document.getElementById('gbSubmitBtn');
  const list = document.getElementById('gbList');
  if (!form || !list) return;

  // Tampilkan jumlah tamu hanya jika tamu memilih "hadir"
  if (presenceInput && countGroup) {
    presenceInput.addEventListener('change', () => {
      if (presenceInput.value === 'hadir') {
        countGroup.style.display = 'block';
      } else {
        countGroup.style.display = 'none';
      }
    });
  }

  // Label tampilan untuk status kehadiran
  const statusLabels = {
    hadir: 'Hadir',
    tidak_hadir: 'Tidak Hadir',
    ragu: 'Masih Ragu',
  };

  // Render daftar ucapan (textContent untuk cegah XSS)
  app.renderWishes = function (data) {
    if (!data || data.length === 0) {
      list.innerHTML = '<p style="color:#9a9a9a;text-align:center;">Belum ada ucapan. Jadilah yang pertama!</p>';
      return;
    }
    list.innerHTML = '';
    data.forEach((item) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'gb-message';

      const header = document.createElement('div');
      header.className = 'gb-header';

      const nameEl = document.createElement('strong');
      nameEl.textContent = item.guest_name;

      const badgeEl = document.createElement('span');
      // Mapping class badge sesuai user request (hadir, tidak_hadir, ragu)
      let badgeClass = 'presence-badge';
      if (item.attendance === 'hadir') badgeClass += ' presence-hadir';
      else if (item.attendance === 'tidak_hadir') badgeClass += ' presence-tidak-hadir';
      else badgeClass += ' presence-ragu';
      
      badgeEl.className = badgeClass;
      const countInfo = (item.attendance === 'hadir' && item.guest_count > 1) ? ` (${item.guest_count} org)` : '';
      badgeEl.textContent = (statusLabels[item.attendance] || item.attendance) + countInfo;

      const timeEl = document.createElement('span');
      timeEl.className = 'gb-time';
      if (item.created_at) {
        timeEl.textContent = new Date(item.created_at).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }

      header.append(nameEl, badgeEl, timeEl);

      const msgEl = document.createElement('p');
      msgEl.textContent = item.message;

      wrapper.append(header, msgEl);
      list.appendChild(wrapper);
    });
  };

  // Ambil dan tampilkan ucapan dari database
  app.loadWishes = async function () {
    if (!db) {
      list.innerHTML = '<p style="color:#ff6b6b;">Koneksi belum siap. Muat ulang halaman.</p>';
      return;
    }
    try {
      const { data, error } = await db
        .from('rsvps')
        .select('guest_name, attendance, guest_count, message, created_at')
        .not('message', 'is', null)
        .order('created_at', { ascending: false });
      if (error) throw error;
      app.renderWishes(data);
    } catch (e) {
      console.error('Gagal memuat ucapan:', e);
      list.innerHTML = '<p style="color:#ff6b6b;">Gagal memuat ucapan.</p>';
    }
  };

  // Kirim RSVP & ucapan ke Supabase
  app.sendMessage = async function () {
    const guestName = nameInput.value.trim();
    const attendance = presenceInput ? presenceInput.value : 'hadir';
    const rawCount = countInput ? parseInt(countInput.value, 10) : 1;
    const guestCount = attendance === 'hadir' ? Math.min(10, Math.max(1, rawCount || 1)) : 1;
    const rawMessage = messageInput.value.trim();

    if (!guestName) {
      alert('Nama Anda wajib diisi.');
      nameInput.focus();
      return;
    }

    if (!db) {
      alert('Koneksi belum siap. Muat ulang halaman.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...';
    }

    try {
      const { error } = await db.from('rsvps').insert([
        {
          guest_name: guestName,
          attendance: attendance,
          guest_count: guestCount,
          message: rawMessage.length > 0 ? rawMessage : null,
        },
      ]);
      if (error) throw error;

      nameInput.value = '';
      if (presenceInput) presenceInput.value = 'hadir';
      if (countInput) countInput.value = '1';
      if (countGroup) countGroup.style.display = 'block';
      messageInput.value = '';

      alert('Terima kasih! Konfirmasi kehadiran dan doa Anda berhasil dikirim.');
      app.loadWishes();
    } catch (e) {
      console.error('Gagal mengirim ucapan:', e);
      alert('Gagal mengirim: ' + (e.message || 'Coba lagi nanti.'));
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim';
      }
    }
  };

  app.loadWishes();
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
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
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
    dot.addEventListener('click', () => {
      app.goToSlide(i);
      resetAutoplay();
    });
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
// Open Invitation
// -------------------------------------------------
app.openInvitation = function () {
  const welcome = document.getElementById('welcome');
  const mainWrapper = document.getElementById('main-wrapper');
  const btn = document.getElementById('btnMusicFixed');
  if (welcome) welcome.classList.add('hidden');
  if (mainWrapper) mainWrapper.classList.remove('hidden');
  const audio = document.getElementById('bgAudio');
  if (audio) {
    audio.play().then(() => app.updateIcon(btn)).catch(() => {});
  }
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
  app.initGuestName();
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
