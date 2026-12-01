import './style.css';

const icons = {
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3.5 10.5 8.5-7 8.5 7v9a1 1 0 0 1-1 1h-5v-6h-5v6H4.5a1 1 0 0 1-1-1z"/></svg>',
  daily: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7 3.5v4M17 3.5v4M3.5 9h17M8 13.5l2 2 5-5"/></svg>',
  active: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h2M9 7h11M4 12h2M9 12h11M4 17h2M9 17h11"/><path d="M6 5.5v3M6 10.5v3M6 15.5v3"/></svg>',
  finished: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.3 2.3 4.7-5"/></svg>',
  goals: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>',
  profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="3.3"/><path d="M5 20.5c.7-3.3 3.2-5.3 7-5.3s6.3 2 7 5.3"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5c0-.8.7-1.5 1.5-1.5h7c.8 0 1.5.7 1.5 1.5v15l-5-3.5-5 3.5z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 9 5 5 5-5"/></svg>',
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

const challenges = [
  { title: 'Take the stairs today', points: '+2' },
  { title: 'Turn off unused lights', points: '+1' },
  { title: 'Spend ten minutes in nature', points: '+1' }
];

const activeChallenge = { title: 'Plant based meal' };
const finishedChallenges = [
  { title: 'Screen break', date: 'Nov 30, 2026' },
  { title: 'Walk 30 minutes', date: 'Nov 30, 2026' }
];
const leadershipRows = [
  ['26.', 'Nicola', '15'],
  ['27.', 'sandro', '15'],
  ['28.', 'Xavier', '12'],
  ['29.', 'Alice', '9'],
  ['30.', 'Luca', '9'],
  ['31.', 'Olmo', '8']
];
const detailContent = {
  title: 'Bring a reusable water bottle',
  description: 'Fill a reusable bottle and carry it with you today instead of buying bottled water.',
  points: '+1 point',
  impact: 'Using a reusable bottle helps reduce single-use plastic waste and keeps a small habit going all day.',
  info: 'Choose a bottle you already have, fill it before you leave, and keep it somewhere easy to reach.'
};

const app = document.querySelector('#root');
const savedChallengeIndexes = new Set();
let toastTimer;

function navigationMarkup(selectedLabel) {
  return `
    <nav class="bottom-nav" aria-label="Main navigation">
      ${navItems.map(([icon, label]) => `
        <button class="nav-item ${label === selectedLabel ? 'selected' : ''}" data-label="${label}" type="button">
          <span class="nav-icon">${icons[icon]}</span>
          <span>${label}</span>
        </button>
      `).join('')}
    </nav>
    <div class="toast" role="status" aria-live="polite"></div>
  `;
}

function showToast(message) {
  const toast = document.querySelector('.toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 1800);
}

function renderHome() {
  app.innerHTML = `
    <main class="app-shell">
      <section class="content home-content" aria-label="BetterDay home">
        <button class="profile-chip" type="button">Naomi</button>
        <h1>BetterDay</h1>
        <article class="summary-card active-overview" role="button" tabindex="0" aria-label="Open active challenges">
          <div class="card-heading"><span>Active challenges</span><span class="count-badge">1</span></div>
          <div class="divider"></div>
          <div class="progress-area"><div class="progress-ring"><div class="progress-inner"><strong>2/5</strong><span>completed</span></div></div></div>
          <div class="divider lower-divider"></div>
          <div class="goal-row"><div><span class="eyebrow">Daily goal</span><span class="goal-text">Complete 5 challenges</span></div><button class="icon-button" type="button" aria-label="View active challenges">${icons.arrow}</button></div>
        </article>
        <button class="section-card" type="button">Daily challenges</button>
        <button class="section-card" type="button">Finished challenges</button>
      </section>
      ${navigationMarkup('Home')}
    </main>
  `;
  document.querySelector('.profile-chip').addEventListener('click', () => showToast('Profile selected'));
  document.querySelector('.active-overview').addEventListener('click', renderActive);
  document.querySelectorAll('.section-card')[0].addEventListener('click', renderDaily);
  document.querySelectorAll('.section-card')[1].addEventListener('click', renderFinished);
  bindNavigation();
}

function renderDaily(showSavedOnly = false) {
  const visibleChallenges = challenges
    .map((challenge, index) => ({ challenge, index }))
    .filter(({ index }) => !showSavedOnly || savedChallengeIndexes.has(index));

  app.innerHTML = `
    <main class="app-shell">
      <section class="content" aria-label="Daily challenges">
        <h1>Daily challenges</h1>
        <p class="intro">Choose a challenge<br />for your day.</p>
        <div class="challenge-meta"><button class="saved-filter ${showSavedOnly ? 'active' : ''}" type="button">${icons.bookmark}<span>Saved ${savedChallengeIndexes.size}</span></button><span class="remaining"><strong id="remaining-count">9</strong> remaining today</span></div>
        <div class="challenge-list">
          ${visibleChallenges.length > 0 ? visibleChallenges.map(({ challenge, index }) => `
            <article class="challenge-card" data-index="${index}">
              <div class="challenge-topline"><h2>${challenge.title}</h2><span class="points">${challenge.points}</span><button class="bookmark-button ${savedChallengeIndexes.has(index) ? 'saved' : ''}" type="button" aria-label="${savedChallengeIndexes.has(index) ? 'Remove' : 'Save'} ${challenge.title}">${icons.bookmark}</button></div>
              <div class="challenge-actions"><button class="details-button" type="button">View details</button><button class="add-button" type="button">Add challenge</button></div>
            </article>
          `).join('') : '<p class="empty-saved">No saved challenges yet. Tap the bookmark on a challenge to save it here.</p>'}
        </div>
      </section>
      ${navigationMarkup('Daily')}
    </main>
  `;
  bindDailyInteractions(showSavedOnly);
  bindNavigation();
}

function renderFinished() {
  app.innerHTML = `
    <main class="app-shell">
      <section class="content finished-content" aria-label="Finished challenges">
        <h1>Finished Challenges</h1>
        <div class="finished-list-card">
          ${finishedChallenges.map((challenge) => `
            <article class="finished-row">
              <span class="finished-check">${icons.finished}</span>
              <div class="finished-row-copy"><strong>${challenge.title}</strong><span>${challenge.date}</span></div>
              <button class="bookmark-button" type="button" aria-label="Save ${challenge.title}">${icons.bookmark}</button>
              <button class="redo-button" type="button">Redo</button>
            </article>
          `).join('')}
        </div>
        <h2 class="leadership-title">Challenges Leadership</h2>
        <section class="leaderboard-card" aria-label="Challenges leadership">
          <div class="leaderboard-tabs" role="tablist" aria-label="Leadership period">
            <button class="leaderboard-tab selected" type="button" role="tab" aria-selected="true" data-period="day"><strong>D</strong><span>Day</span></button>
            <button class="leaderboard-tab" type="button" role="tab" aria-selected="false" data-period="month"><strong>M</strong><span>Month</span></button>
            <button class="leaderboard-tab" type="button" role="tab" aria-selected="false" data-period="year"><strong>Y</strong><span>Year</span></button>
          </div>
          <div class="leaderboard-heading"><span>Position</span><span>Pts.</span></div>
          <div class="leaderboard-rows">
            ${leadershipRows.map(([position, name, points]) => `
              <div class="leaderboard-row ${name === 'sandro' ? 'current-user' : ''}"><span>${position} ${name}</span><strong>${points}</strong></div>
            `).join('')}
          </div>
        </section>
      </section>
      ${navigationMarkup('Finished')}
    </main>
  `;
  document.querySelectorAll('.redo-button').forEach((button) => {
    button.addEventListener('click', () => showToast('Challenge added to your day'));
  });
  document.querySelectorAll('.leaderboard-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.leaderboard-tab').forEach((item) => {
        const isSelected = item === tab;
        item.classList.toggle('selected', isSelected);
        item.setAttribute('aria-selected', String(isSelected));
      });
      showToast(`${tab.dataset.period} leadership selected`);
    });
  });
  bindNavigation();
}

function renderActive() {
  app.innerHTML = `
    <main class="app-shell">
      <section class="content active-content" aria-label="Active challenges">
        <h1>Your Challenges</h1>
        <article class="active-card">
          <div class="active-title-row"><h2>${activeChallenge.title}</h2><button class="bookmark-button" type="button" aria-label="Save ${activeChallenge.title}">${icons.bookmark}</button></div>
          <button class="active-details" type="button">View details</button>
          <div class="active-actions"><button class="cancel-button" type="button">Cancel</button><button class="done-button" type="button">Done</button></div>
        </article>
      </section>
      ${navigationMarkup('Active')}
    </main>
  `;
  document.querySelector('.active-details').addEventListener('click', renderDetail);
  document.querySelector('.cancel-button').addEventListener('click', () => showToast('Challenge cancelled'));
  document.querySelector('.done-button').addEventListener('click', () => showToast('Challenge marked as done'));
  document.querySelector('.active-card .bookmark-button').addEventListener('click', (event) => {
    event.currentTarget.classList.toggle('saved');
    showToast(event.currentTarget.classList.contains('saved') ? 'Challenge saved' : 'Challenge removed from saved');
  });
  bindNavigation();
}

function renderDetail() {
  app.innerHTML = `
    <main class="app-shell detail-shell">
      <section class="content detail-content" aria-label="Challenge details">
        <div class="detail-heading"><button class="back-button" type="button" aria-label="Back to daily challenges">${icons.back}</button><h1>${detailContent.title}</h1></div>
        <p class="detail-description">${detailContent.description}</p>
        <div class="detail-points"><strong>${detailContent.points}</strong><span>when this challenge is completed</span></div>
        <div class="accordion-list"><div class="accordion-item"><button class="accordion-trigger" type="button" aria-expanded="false"><span>Environmental impact</span>${icons.chevron}</button><p class="accordion-copy">${detailContent.impact}</p></div><div class="accordion-item"><button class="accordion-trigger" type="button" aria-expanded="false"><span>More info</span>${icons.chevron}</button><p class="accordion-copy">${detailContent.info}</p></div></div>
        <button class="challenge-added" type="button">Challenge added</button>
      </section>
      ${navigationMarkup('Daily')}
    </main>
  `;
  document.querySelector('.back-button').addEventListener('click', renderDaily);
  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const isOpen = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });
  document.querySelector('.challenge-added').addEventListener('click', renderActive);
  bindNavigation();
}

function bindNavigation() {
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', () => {
      const label = item.dataset.label;
      if (label === 'Home') renderHome();
      else if (label === 'Daily') renderDaily();
      else if (label === 'Active') renderActive();
      else if (label === 'Finished') renderFinished();
      else showToast(`${label} selected`);
    });
  });
}

function bindDailyInteractions(showSavedOnly) {
  document.querySelector('.saved-filter').addEventListener('click', () => renderDaily(!showSavedOnly));
  document.querySelectorAll('.challenge-card').forEach((card) => {
    const challengeIndex = Number(card.dataset.index);
    const title = card.querySelector('h2').textContent;
    const addButton = card.querySelector('.add-button');
    const bookmarkButton = card.querySelector('.bookmark-button');
    card.querySelector('.details-button').addEventListener('click', renderDetail);
    bookmarkButton.addEventListener('click', () => {
      if (savedChallengeIndexes.has(challengeIndex)) savedChallengeIndexes.delete(challengeIndex);
      else savedChallengeIndexes.add(challengeIndex);
      renderDaily(showSavedOnly);
      showToast(savedChallengeIndexes.has(challengeIndex) ? 'Challenge saved' : 'Challenge removed from saved');
    });
    addButton.addEventListener('click', () => {
      if (addButton.classList.contains('added')) return;
      addButton.classList.add('added');
      addButton.textContent = 'Added';
      addButton.setAttribute('aria-pressed', 'true');
      const remainingCount = document.querySelector('#remaining-count');
      remainingCount.textContent = String(Number(remainingCount.textContent) - 1);
      showToast(`${title} added to your day`);
    });
  });
}

renderHome();
