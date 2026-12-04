/* ========================================
   Desain 1: Minimalis Hitam Emas - JS
   ======================================== */

const app = {};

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
        if (loading) { loading.style.opacity = '0'; setTimeout(() => { loading.style.display = 'none'; }, 500); }
      }, 400);
    }
  }, 100);
};

app.initAudio = function () {
  const audio = document.getElementById('bgAudio');
  const btn = document.getElementById('btnMusicFixed');
  const icon = btn ? btn.querySelector('i') : null;
  if (!audio || !btn) return;
  btn.classList.remove('d-none');
  function playOnce() { audio.play().catch(() => {}); document.removeEventListener('click', playOnce); document.removeEventListener('touchstart', playOnce); app.updateIcon(btn); }
  document.addEventListener('click', playOnce);
  document.addEventListener('touchstart', playOnce);
  btn.addEventListener('click', () => { if (audio.paused) { audio.play(); } else { audio.pause(); } app.updateIcon(btn); });
};

app.updateIcon = function (btn) {
  const audio = document.getElementById('bgAudio');
  const icon = btn ? btn.querySelector('i') : null;
  if (!icon || !audio) return;
  icon.className = audio.paused ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-up';
};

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
    a.href = src; a.download = 'foto-undangan.jpg';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  if (closeBtn) closeBtn.addEventListener('click', app.closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) app.closeModal(); });
};

app.initCountdown = function () {
  const targetDate = new Date('2026-12-27T10:00:00').getTime();
  const ids = { day: document.getElementById('cdDay'), hour: document.getElementById('cdHour'), minute: document.getElementById('cdMinute'), second: document.getElementById('cdSecond') };
  function update() {
    const now = new Date().getTime();
    let diff = targetDate - now; if (diff < 0) diff = 0;
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);
    const values = [d, h, m, s];
    Object.keys(ids).forEach((key, i) => { if (ids[key]) ids[key].textContent = String(values[i]).padStart(2, '0'); });
  }
  update(); setInterval(update, 1000);
};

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
      const presenceBadge = msg.presence === 'hadir' ? '<span class="presence-badge presence-hadir">&#10003; Hadir</span>' : '<span class="presence-badge presence-tidak-hadir">&#10007; Belum Hadir</span>';
      const time = msg.created_at ? new Date(msg.created_at).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      el.innerHTML = `<div class="gb-header"><strong>${app.escapeHtml(msg.name)}</strong> ${presenceBadge}${time ? '<span class="gb-time">' + time + '</span>' : ''}</div><p>${app.escapeHtml(msg.message)}</p>`;
      list.appendChild(el);
    });
  };
  app.escapeHtml = function (text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await app.sendMessage();
  });
};

app.sendMessage = async function () {
  const nameInput = document.getElementById('gbName');
  const messageInput = document.getElementById('gbMessage');
  if (!nameInput || !messageInput) return;
  const name = nameInput.value.trim();
  const message = messageInput.value.trim();
  if (!name || !message) { alert('Nama dan ucapan harus diisi.'); return; }
  let messages = [];
  try { messages = JSON.parse(localStorage.getItem('wedding_messages_desain1') || '[]'); } catch (e) {}
  messages.push({ name, message, time: new Date().toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }), presence: 'hadir' });
  try { localStorage.setItem('wedding_messages_desain1', JSON.stringify(messages)); } catch (e) {}
  app.renderMessages(messages);
  nameInput.value = '';
  messageInput.value = '';
  alert('Ucapan dan doa Anda telah dikirim.');
};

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
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
        alert('Teks disalin: ' + text);
      });
    });
  });
};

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

app.initSlider = function () {
  const slider = document.getElementById('gallerySlider');
  const track = slider ? slider.querySelector('.slider-track') : null;
  if (!track) return;
};

app.openInvitation = function () {
  const welcome = document.getElementById('welcome');
  const mainWrapper = document.getElementById('main-wrapper');
  if (welcome) welcome.classList.add('hidden');
  if (mainWrapper) mainWrapper.classList.remove('hidden');
  const audio = document.getElementById('bgAudio');
  if (audio) audio.play().catch(() => {});
};

window.app = app;
window.openModal = app.openModal;
window.closeModal = app.closeModal;
window.downloadModal = app.downloadModal;
window.nextSlide = app.nextSlide;
window.prevSlide = app.prevSlide;
window.openInvitation = app.openInvitation;
window.sendMessage = app.sendMessage;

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