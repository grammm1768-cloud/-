// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
revealEls.forEach((el) => revealObserver.observe(el));

// Liquid card shine follows cursor
function bindLiquidShine() {
  document.querySelectorAll('.liquid-card, .card').forEach((card) => {
    if (card.dataset.liquidBound) return;
    card.dataset.liquidBound = '1';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '0%');
    });
  });
}
bindLiquidShine();

function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submitBtn = document.getElementById('contact-submit');
  if (!form) return;

  if (new URLSearchParams(window.location.search).get('sent') === '1' && status) {
    status.textContent = 'ส่งข้อความแล้ว ขอบคุณที่ติดต่อเรา เราจะตอบกลับโดยเร็วที่สุด';
    status.className =
      'mb-4 text-sm rounded-xl px-4 py-3 bg-[#e0e7ff] text-[#1e3a5f] border border-[#3b82f6]/30';
    status.classList.remove('hidden');
    history.replaceState(null, '', `${window.location.pathname}#contact`);
  }

  const cafeEmail = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.cafeEmail)?.trim() || '';
  const emailReady = cafeEmail && !cafeEmail.includes('your-email');

  if (!emailReady) {
    if (status) {
      status.textContent = 'ตั้งอีเมลร้านใน config.js (cafeEmail) ก่อนใช้ฟอร์ม';
      status.className =
        'mb-4 text-sm rounded-xl px-4 py-3 bg-amber-50 text-amber-900 border border-amber-200';
      status.classList.remove('hidden');
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('แก้ไข cafeEmail ใน config.js');
    });
    return;
  }

  const nextUrl = new URL(window.location.href.split('?')[0]);
  nextUrl.searchParams.set('sent', '1');
  nextUrl.hash = 'contact';

  let nextInput = form.querySelector('input[name="_next"]');
  if (!nextInput) {
    nextInput = document.createElement('input');
    nextInput.type = 'hidden';
    nextInput.name = '_next';
    form.appendChild(nextInput);
  }
  nextInput.value = nextUrl.toString();

  form.action = `https://formsubmit.co/${encodeURIComponent(cafeEmail)}`;
  form.method = 'POST';

  form.addEventListener('submit', () => {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังส่ง...';
    }
  });
}

initContactForm();

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=เรือนไม้งาม+cafe+ศรีเมืองใหม่+อุบลราชธานี';

const SECTION_IDS = {
  hero: 'hero',
  about: 'about',
  services: 'services',
  testimonials: 'testimonials',
  contact: 'contact',
};

function scrollToSection(href) {
  if (href === 'maps') {
    window.open(MAPS_URL, '_blank', 'noopener');
    return;
  }
  const id = SECTION_IDS[href] || href.replace(/^#/, '');
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.querySelectorAll('[data-href]').forEach((btn) => {
  btn.addEventListener('click', () => {
    scrollToSection(btn.dataset.href);
    document.getElementById('mobile-menu')?.classList.add('hidden');
  });
});

// Directional button circle follows cursor
document.querySelectorAll('.directional-button').forEach((btn) => {
  const circle = btn.querySelector('.directional-button-circle');
  if (!circle) return;
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    circle.style.left = `${x}%`;
    circle.style.top = `${y}%`;
  });
});

// Nav scroll shadow on card
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav?.classList.toggle('nav-scrolled', window.scrollY > 24);
});

// Mobile menu
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
menuBtn?.addEventListener('click', () => {
  mobileMenu?.classList.toggle('hidden');
});

// Menu tabs
const menuGrid = document.getElementById('menu-grid');
const menuTabs = document.getElementById('menu-tabs');

function renderMenu(category) {
  const data = MENU_DATA[category];
  if (!data || !menuGrid) return;
  menuGrid.innerHTML = data.items
    .map(
      (item, i) => `
    <div class="liquid-card liquid-card-sm p-5 reveal fade-up" style="transition-delay:${(i % 6) * 0.05}s">
      <div class="flex justify-between items-start gap-3">
        <h4 class="font-medium text-[#0f172a] leading-snug">${item.name}</h4>
        <span class="shrink-0 font-semibold text-[#1d4ed8]">฿${item.price}</span>
      </div>
    </div>`
    )
    .join('');
  menuGrid.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
  bindLiquidShine();
}

if (menuTabs) {
  const cats = Object.keys(MENU_DATA);
  menuTabs.innerHTML = cats
    .map(
      (key, i) => `
    <button data-cat="${key}" class="liquid-tab menu-tab ${i === 0 ? 'active' : ''}">
      ${MENU_DATA[key].labelTh}
    </button>`
    )
    .join('');

  menuTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    menuTabs.querySelectorAll('.menu-tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    renderMenu(btn.dataset.cat);
  });

  renderMenu(cats[0]);
}
