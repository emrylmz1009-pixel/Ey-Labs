/**
 * EMR LABS // PORTFOLIO JAVASCRIPT ENGINE
 * Web Audio API, Modal ve Sayaç Animasyonları
 */

const PROJECTS_DATA = {
  kacgunkaldi: {
    title: "Kaç Gün Kaldı?",
    tagline: "Tatil, Karne ve Yaz Tatili Geri Sayım Uygulaması",
    icon: "📅",
    badges: ["MEB 2026-2027", "Android Widget", "Günlük Bildirim"],
    description: "2026-2027 eğitim-öğretim yılı için bir sonraki tatile, karneye ve yaz tatiline kaç gün kaldığını tek bakışta gösteren Android uygulaması. Ana ekran widget'ları ve günlük hatırlatmalarla takvimi sürekli göz önünde tutar.",
    features: [
      "Bir sonraki tatile kalan gün: Yaklaşan tatil ve özel günlerin geri sayımı.",
      "Yaz tatili geri sayımı: Karne gününe kadar kalan süreyi gösteren özel widget.",
      "5 farklı ana ekran widget'ı: Kompakt, detaylı, yaklaşan liste, yaz tatili ve eğitim yılı ilerleme çubuğu.",
      "Günlük hatırlatma bildirimleri: Tatil yaklaştığında haber veren bildirimler.",
      "Güncel takvim verisi: MEB 2026-2027 çalışma takvimi internetten güncellenebilir."
    ],
    tech: ["Android", "App Widgets", "BroadcastReceiver", "Bildirimler", "HTML/CSS/JS arayüz"],
    links: { apk: "apks/KacGunKaldi.apk" }
  }
};

// ==========================================
// 2. WEB AUDIO API SES MOTORU (SFX ENGINE)
// ==========================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('sound_enabled') !== 'false';
  }

  init() {
    if (!this.ctx && typeof AudioContext !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('sound_enabled', this.enabled);
    if (this.enabled) {
      this.init();
      this.playClick();
    }
    return this.enabled;
  }

  playClick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  playWhoosh() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.12);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  playChime() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = now + (i * 0.04);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.04, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.2);
    });
  }
}

const sfx = new SoundFX();

// ==========================================
// 4. MODAL DETAY GÖRÜNÜMÜ
// ==========================================
function openProjectModal(projectId) {
  try {
    const project = PROJECTS_DATA[projectId];
    if (!project) {
      console.warn("Proje bulunamadı:", projectId);
      return;
    }

    try { sfx.playChime(); } catch(e) {}

    const modal = document.getElementById('projectModal');
    const modalBody = document.getElementById('modalBody');
    if (!modal || !modalBody) return;

    let apkBtn = '';
    if (project.links && project.links.apk) {
      apkBtn = `<a href="${project.links.apk}" download class="btn btn-primary">📲 Android APK İndir</a>`;
    }

    modalBody.innerHTML = `
      <div class="modal-header-top">
        <div class="modal-icon">${project.icon}</div>
        <div>
          <h2 class="modal-title">${project.title}</h2>
          <p class="modal-subtitle">${project.tagline}</p>
        </div>
      </div>

      <div class="card-badges" style="margin-bottom: 20px;">
        ${project.badges.map(b => `<span class="badge badge-cyan">${b}</span>`).join('')}
      </div>

      <h4 class="modal-section-title">Mimari ve Çözülen Problem</h4>
      <p style="color: var(--text-muted); line-height: 1.6; margin-bottom: 20px;">
        ${project.description}
      </p>

      <h4 class="modal-section-title">Öne Çıkan Özellikler & Fonksiyonlar</h4>
      <ul class="modal-features-list">
        ${project.features.map(f => `<li>${f}</li>`).join('')}
      </ul>

      <h4 class="modal-section-title">Kullanılan Teknolojiler</h4>
      <div class="tech-tags">
        ${project.tech.map(t => `<span class="tech-pill">${t}</span>`).join('')}
      </div>

      <div class="modal-actions">
        ${apkBtn}
      </div>
    `;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  } catch (err) {
    console.error("Modal açılırken hata:", err);
  }
}

function closeProjectModal() {
  try {
    try { sfx.playClick(); } catch(e) {}
    const modal = document.getElementById('projectModal');
    if (modal) {
      modal.classList.remove('active');
    }
    document.body.style.overflow = 'auto';
  } catch (err) {
    console.error("Modal kapatılırken hata:", err);
  }
}

// Global window objesine bağlama
window.openProjectModal = openProjectModal;
window.closeProjectModal = closeProjectModal;

// Modal dışına tıklayınca kapatma
document.addEventListener('DOMContentLoaded', () => {
  const modalEl = document.getElementById('projectModal');
  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target.id === 'projectModal') {
        closeProjectModal();
      }
    });
  }
});

// ESC tuşu ile modal kapatma
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeProjectModal();
  }
});

// ==========================================
// 5. TOAST VE PROMPT KOPYALAMA
// ==========================================
function showToast(message) {
  const toast = document.getElementById('toastNotification');
  toast.querySelector('.toast-message').textContent = message;
  toast.classList.add('show');
  sfx.playChime();

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ==========================================
// 6. SAYI SAYMA ANİMASYONU (STATS COUNTER)
// ==========================================
function animateCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  statNumbers.forEach(el => {
    const targetText = el.getAttribute('data-target');
    const target = parseInt(targetText);
    if (isNaN(target)) return;

    let count = 0;
    const duration = 1200;
    const stepTime = 30;
    const steps = duration / stepTime;
    const increment = target / steps;

    const timer = setInterval(() => {
      count += increment;
      if (count >= target) {
        el.textContent = targetText === "100" ? "100%" : (targetText === "60" ? "60 FPS" : target);
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(count);
      }
    }, stepTime);
  });
}

// ==========================================
// SAYFA BAŞLANGICI
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  animateCounters();

  const soundBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');
  const soundLabel = soundBtn.querySelector('.sound-label');

  if (!sfx.enabled) {
    soundIcon.textContent = '🔇';
    soundLabel.textContent = 'Ses: Kapalı';
  }

  soundBtn.addEventListener('click', () => {
    const isEnabled = sfx.toggle();
    soundIcon.textContent = isEnabled ? '🔊' : '🔇';
    soundLabel.textContent = isEnabled ? 'Ses: Açık' : 'Ses: Kapalı';
    showToast(isEnabled ? "Ses efektleri aktifleştirildi!" : "Ses efektleri kapatıldı.");
  });

  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', () => {
      try { sfx.playClick(); } catch (e) {}
    });
  });
});
