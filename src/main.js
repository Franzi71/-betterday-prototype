import './style.css';

const icons = {
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3.5 10.5 8.5-7 8.5 7v9a1 1 0 0 1-1 1h-5v-6h-5v6H4.5a1 1 0 0 1-1-1z"/></svg>',
  daily: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7 3.5v4M17 3.5v4M3.5 9h17M8 13.5l2 2 5-5"/></svg>',
  active: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h2M9 7h11M4 12h2M9 12h11M4 17h2M9 17h11"/><path d="M6 5.5v3M6 10.5v3M6 15.5v3"/></svg>',
  finished: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.3 2.3 4.7-5"/></svg>',
  goals: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>',
  profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="3.3"/><path d="M5 20.5c.7-3.3 3.2-5.3 7-5.3s6.3 2 7 5.3"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'
};

const navItems = [
  ['home', 'Home'],
  ['daily', 'Daily'],
  ['active', 'Active'],
  ['finished', 'Finished'],
  ['goals', 'Goals'],
  ['profile', 'Profile']
];

const app = document.querySelector('#root');

app.innerHTML = `
  <main class="app-shell">
    <section class="content" aria-label="BetterDay home">
      <h1>BetterDay</h1>

      <article class="summary-card">
        <div class="card-heading">
          <span>Active challenges</span>
          <span class="count-badge">1</span>
        </div>
        <div class="divider"></div>
        <div class="progress-area">
          <div class="progress-ring" aria-label="2 of 5 challenges completed">
            <div class="progress-inner">
              <strong>2/5</strong>
              <span>completed</span>
            </div>
          </div>
        </div>
        <div class="divider lower-divider"></div>
        <div class="goal-row">
          <div>
            <span class="eyebrow">Daily goal</span>
            <span class="goal-text">Complete 5 challenges</span>
          </div>
          <button class="icon-button" aria-label="View daily goal">${icons.arrow}</button>
        </div>
      </article>

      <button class="section-card" data-section="Daily challenges">Daily challenges</button>
      <button class="section-card" data-section="Finished challenges">Finished challenges</button>
    </section>

    <nav class="bottom-nav" aria-label="Main navigation">
      ${navItems.map(([icon, label], index) => `
        <button class="nav-item ${index === 0 ? 'selected' : ''}" data-label="${label}">
          <span class="nav-icon">${icons[icon]}</span>
          <span>${label}</span>
        </button>
      `).join('')}
    </nav>
    <div class="toast" role="status" aria-live="polite"></div>
  </main>
`;

const toast = document.querySelector('.toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 1800);
}

document.querySelectorAll('.nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelector('.nav-item.selected')?.classList.remove('selected');
    item.classList.add('selected');
    showToast(`${item.dataset.label} selected`);
  });
});

document.querySelector('.icon-button').addEventListener('click', () => showToast('Daily goal opened'));
document.querySelectorAll('.section-card').forEach((card) => {
  card.addEventListener('click', () => showToast(`${card.dataset.section} opened`));
});
