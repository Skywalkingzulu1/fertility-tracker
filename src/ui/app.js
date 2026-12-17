// App shell: view router + basic interactivity (Lane A, FT-005/FT-006/FT-007)

const VIEW_IDS = ['dashboard','calendar','checkin','bbt','history','ai'];
const navLinks = document.querySelectorAll('.nav-link');
const views = VIEW_IDS.map(id => document.getElementById(id));
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.getElementById('nav-menu');

function showView(id) {
  VIEW_IDS.forEach(v => {
    const el = document.getElementById(v);
    el.classList.toggle('active', v === id);
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.dataset.view === id);
  });
  if (navMenu) navMenu.classList.remove('open');
  if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
}

navLinks.forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    showView(a.dataset.view);
  });
});

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const open = !navMenu.classList.contains('open');
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

// Default to dashboard
showView('dashboard');

// ---- Daily check-in form (FT-007) ----
const checkinForm = document.getElementById('checkin-form');
const checkinToast = document.getElementById('checkin-toast');
const flowBtns = document.querySelectorAll('.flow-btn');

let selectedFlow = null;
flowBtns.forEach(b => {
  b.addEventListener('click', () => {
    flowBtns.forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
    selectedFlow = b.dataset.value;
  });
});

checkinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const mood = document.getElementById('mood').value.trim();
  const symptoms = document.getElementById('symptoms').value.trim();
  const entry = {
    id: crypto.randomUUID(),
    date: new Date().toISOString().slice(0, 10),
    flowIntensity: selectedFlow || 'none',
    mood: mood || undefined,
    symptom: symptoms || undefined,
    createdAt: new Date().toISOString(),
  };
  console.log('Check-in entry:', entry);
  checkinForm.reset();
  flowBtns.forEach(x => x.classList.remove('selected'));
  selectedFlow = null;
  checkinToast.classList.remove('hidden');
  setTimeout(() => checkinToast.classList.add('hidden'), 2000);
});

// ---- BBT form (FT-008) ----
const bbtForm = document.getElementById('bbt-form');
bbtForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const temp = document.getElementById('bbt-temp').value;
  const unit = document.getElementById('bbt-unit').value;
  const date = document.getElementById('bbt-date').value;
  console.log('BBT entry:', { id: crypto.randomUUID(), date, temperatureCelsius: Number(temp), unit, createdAt: new Date().toISOString() });
  bbtForm.reset();
});
