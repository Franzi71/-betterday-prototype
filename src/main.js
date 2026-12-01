import { createClient } from '@supabase/supabase-js';
import './style.css';

const supabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  : null;

function requireSupabase(message = 'Challenges could not be loaded') {
  if (!supabase) showToast(message);
  return Boolean(supabase);
}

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
  { key: 'take-stairs-today', title: 'Take the stairs today', points: 2 },
  { key: 'turn-off-unused-lights', title: 'Turn off unused lights', points: 1 },
  { key: 'spend-ten-minutes-in-nature', title: 'Spend ten minutes in nature', points: 1 }
];

const detailContent = {
  key: 'reusable-water-bottle',
  title: 'Bring a reusable water bottle',
  description: 'Fill a reusable bottle and carry it with you today instead of buying bottled water.',
  points: 1,
  impact: 'Using a reusable bottle helps reduce single-use plastic waste and keeps a small habit going all day.',
  info: 'Choose a bottle you already have, fill it before you leave, and keep it somewhere easy to reach.'
};

const leadershipRows = [
  ['26.', 'Nicola', '15'],
  ['27.', 'sandro', '15'],
  ['28.', 'Xavier', '12'],
  ['29.', 'Alice', '9'],
  ['30.', 'Luca', '9'],
  ['31.', 'Olmo', '8']
];

const app = document.querySelector('#root');
let challengeProgress = { active: [], finished: [] };
let dailyGoal = readLocalDailyGoal();
let toastTimer;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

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
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 1800);
}

function replaceProgressRow(row) {
  const allRows = [...challengeProgress.active, ...challengeProgress.finished].filter((item) => item.id !== row.id && item.challenge_key !== row.challenge_key);
  challengeProgress = {
    active: [...allRows.filter((item) => item.status === 'active'), ...(row.status === 'active' ? [row] : [])],
    finished: [...allRows.filter((item) => item.status === 'finished'), ...(row.status === 'finished' ? [row] : [])]
  };
}

function activeChallengeKeys() {
  return new Set(challengeProgress.active.map((challenge) => challenge.challenge_key));
}

function readLocalDailyGoal() {
  const storedGoal = Number(localStorage.getItem('betterday-daily-goal'));
  return storedGoal >= 1 && storedGoal <= 20 ? storedGoal : 5;
}

async function loadDailyGoal() {
  if (!supabase) return;
  const { data, error } = await supabase
    .from('daily_goal_settings')
    .select('target')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data || !Number.isInteger(data.target)) {
    showToast('Daily goal could not be loaded');
    return;
  }

  dailyGoal = data.target;
  localStorage.setItem('betterday-daily-goal', String(dailyGoal));
  renderHome();
}

async function saveDailyGoal(target) {
  if (!supabase) {
    dailyGoal = target;
    localStorage.setItem('betterday-daily-goal', String(target));
    return true;
  }

  const { data, error } = await supabase
    .from('daily_goal_settings')
    .update({ target, updated_at: new Date().toISOString() })
    .eq('id', 1)
    .select('target')
    .maybeSingle();

  if (error || !data || !Number.isInteger(data.target)) {
    showToast('Daily goal could not be saved');
    return false;
  }

  dailyGoal = data.target;
  localStorage.setItem('betterday-daily-goal', String(dailyGoal));
  return true;
}

async function loadChallengeProgress() {
  if (!requireSupabase()) return;
  const { data, error } = await supabase
    .from('challenge_progress')
    .select('id, challenge_key, title, points, status, added_at, finished_at')
    .order('added_at', { ascending: false });

  if (error || !Array.isArray(data)) {
    showToast('Challenges could not be loaded');
    return;
  }

  challengeProgress = {
    active: data.filter((challenge) => challenge.status === 'active'),
    finished: data.filter((challenge) => challenge.status === 'finished')
  };
  renderHome();
}

async function saveChallenge(challenge) {
  if (!requireSupabase()) return false;
  const existing = [...challengeProgress.active, ...challengeProgress.finished].find((item) => item.challenge_key === challenge.key);
  const query = existing
    ? supabase
        .from('challenge_progress')
        .update({ status: 'active', finished_at: null, title: challenge.title, points: challenge.points })
        .eq('id', existing.id)
    : supabase
        .from('challenge_progress')
        .insert({ challenge_key: challenge.key, title: challenge.title, points: challenge.points, status: 'active' });
  const { data, error } = await query.select('id, challenge_key, title, points, status, added_at, finished_at').maybeSingle();

  if (error || !data) {
    showToast('Challenge could not be added');
    return false;
  }

  replaceProgressRow(data);
  return true;
}

async function finishChallenge(challengeId) {
  if (!requireSupabase()) return;
  const { data, error } = await supabase
    .from('challenge_progress')
    .update({ status: 'finished', finished_at: new Date().toISOString() })
    .eq('id', challengeId)
    .eq('status', 'active')
    .select('id, challenge_key, title, points, status, added_at, finished_at')
    .maybeSingle();

  if (error || !data) {
    showToast('Challenge could not be completed');
    return;
  }

  replaceProgressRow(data);
  renderFinished();
  showToast('Challenge marked as finished');
}

async function cancelChallenge(challengeId) {
  if (!requireSupabase()) return;
  const { error } = await supabase.from('challenge_progress').delete().eq('id', challengeId);
  if (error) {
    showToast('Challenge could not be cancelled');
    return;
  }

  challengeProgress.active = challengeProgress.active.filter((challenge) => challenge.id !== challengeId);
  renderActive();
  showToast('Challenge cancelled');
}

async function redoChallenge(challengeId) {
  if (!requireSupabase()) return;
  const { data, error } = await supabase
    .from('challenge_progress')
    .update({ status: 'active', finished_at: null })
    .eq('id', challengeId)
    .eq('status', 'finished')
    .select('id, challenge_key, title, points, status, added_at, finished_at')
    .maybeSingle();

  if (error || !data) {
    showToast('Challenge could not be added again');
    return;
  }

  replaceProgressRow(data);
  renderActive();
  showToast('Challenge added to your day');
}

function renderHome() {
  const activeCount = challengeProgress.active.length;
  const completedCount = Math.min(challengeProgress.finished.length, dailyGoal);
  const progress = `${Math.round((completedCount / dailyGoal) * 100)}%`; 

  app.innerHTML = `
    <main class="app-shell">
      <section class="content home-content" aria-label="BetterDay home">
        <button class="profile-chip" type="button">Naomi</button>
        <h1>BetterDay</h1>
        <article class="summary-card active-overview" role="button" tabindex="0" aria-label="Open active challenges">
          <div class="card-heading"><span>Active challenges</span><span class="count-badge">${activeCount}</span></div>
          <div class="divider"></div>
          <div class="progress-area"><div class="progress-ring" style="--progress: ${progress}"><div class="progress-inner"><strong>${completedCount}/${dailyGoal}</strong><span>completed</span></div></div></div>
          <div class="divider lower-divider"></div>
          <button class="goal-row goal-link" type="button" aria-label="Change daily goal"><div><span class="eyebrow">Daily goal</span><span class="goal-text">Complete ${dailyGoal} challenges</span></div><span class="icon-button" aria-hidden="true">${icons.arrow}</span></button>
        </article>
        <button class="section-card" type="button">Daily challenges</button>
        <button class="section-card" type="button">Finished challenges</button>
      </section>
      ${navigationMarkup('Home')}
    </main>
  `;
  document.querySelector('.profile-chip').addEventListener('click', () => showToast('Profile selected'));
  document.querySelector('.active-overview').addEventListener('click', (event) => {
    if (event.target.closest('.goal-link')) return;
    renderActive();
  });
  document.querySelector('.goal-link').addEventListener('click', renderGoal);
  document.querySelectorAll('.section-card')[0].addEventListener('click', renderDaily);
  document.querySelectorAll('.section-card')[1].addEventListener('click', renderFinished);
  bindNavigation();
}

function renderGoal() {
  let selectedGoal = dailyGoal;

  app.innerHTML = `
    <main class="app-shell">
      <section class="content goal-content" aria-label="Daily goal">
        <h1>Daily goal</h1>
        <p class="goal-intro">Choose a pace that feels motivating<br />and realistic for your day.</p>
        <section class="goal-picker-card" aria-label="Choose your daily target">
          <p class="goal-picker-label">Your daily target</p>
          <div class="goal-stepper">
            <button class="goal-adjust" type="button" data-change="-1" aria-label="Decrease daily goal">−</button>
            <div class="goal-value-wrap"><strong id="goal-value">${selectedGoal}</strong><span>challenges</span></div>
            <button class="goal-adjust" type="button" data-change="1" aria-label="Increase daily goal">+</button>
          </div>
          <div class="goal-options" role="group" aria-label="Suggested daily goals">
            ${[3, 5, 7, 10].map((goal) => `<button class="goal-option ${goal === selectedGoal ? 'selected' : ''}" type="button" data-goal="${goal}" aria-pressed="${goal === selectedGoal}">${goal}</button>`).join('')}
          </div>
        </section>
        <p class="goal-note">Your progress ring will gradually move from<br />light green to deep green as you get closer<br />to your goal.</p>
        <button class="save-goal-button" type="button">Save goal</button>
      </section>
      ${navigationMarkup('Goals')}
    </main>
  `;

  const value = document.querySelector('#goal-value');
  const updateGoalDisplay = () => {
    value.textContent = String(selectedGoal);
    document.querySelectorAll('.goal-option').forEach((option) => {
      const isSelected = Number(option.dataset.goal) === selectedGoal;
      option.classList.toggle('selected', isSelected);
      option.setAttribute('aria-pressed', String(isSelected));
    });
    document.querySelectorAll('.goal-adjust').forEach((button) => {
      const change = Number(button.dataset.change);
      button.disabled = (change < 0 && selectedGoal === 1) || (change > 0 && selectedGoal === 20);
    });
  };

  document.querySelectorAll('.goal-adjust').forEach((button) => {
    button.addEventListener('click', () => {
      selectedGoal = Math.min(20, Math.max(1, selectedGoal + Number(button.dataset.change)));
      updateGoalDisplay();
    });
  });
  document.querySelectorAll('.goal-option').forEach((button) => {
    button.addEventListener('click', () => {
      selectedGoal = Number(button.dataset.goal);
      updateGoalDisplay();
    });
  });
  document.querySelector('.save-goal-button').addEventListener('click', async () => {
    const didSave = await saveDailyGoal(selectedGoal);
    if (didSave) {
      renderHome();
      showToast('Daily goal saved');
    }
  });
  updateGoalDisplay();
  bindNavigation();
}

function renderDaily() {
  const savedChallengeKeys = activeChallengeKeys();
  const addedCount = challenges.filter((challenge) => savedChallengeKeys.has(challenge.key)).length;
  const remainingCount = Math.max(0, 9 - addedCount);

  app.innerHTML = `
    <main class="app-shell">
      <section class="content" aria-label="Daily challenges">
        <h1>Daily challenges</h1>
        <p class="intro">Choose a challenge<br />for your day.</p>
        <div class="challenge-meta"><button class="saved-filter" type="button">${icons.bookmark}<span>Saved ${challengeProgress.active.length}</span></button><span class="remaining"><strong id="remaining-count">${remainingCount}</strong> remaining today</span></div>
        <div class="challenge-list">
          ${challenges.map((challenge, index) => {
            const isAdded = savedChallengeKeys.has(challenge.key);
            return `
              <article class="challenge-card" data-index="${index}">
                <div class="challenge-topline"><h2>${challenge.title}</h2><span class="points">+${challenge.points}</span><button class="bookmark-button" type="button" aria-label="Save ${challenge.title}">${icons.bookmark}</button></div>
                <div class="challenge-actions"><button class="details-button" type="button">View details</button><button class="add-button ${isAdded ? 'added' : ''}" type="button" aria-pressed="${isAdded}">${isAdded ? 'Added' : 'Add challenge'}</button></div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
      ${navigationMarkup('Daily')}
    </main>
  `;
  bindDailyInteractions();
  bindNavigation();
}

function renderFinished() {
  app.innerHTML = `
    <main class="app-shell">
      <section class="content finished-content" aria-label="Finished challenges">
        <h1>Finished Challenges</h1>
        <div class="finished-list-card">
          ${challengeProgress.finished.length > 0 ? challengeProgress.finished.map((challenge) => `
            <article class="finished-row">
              <span class="finished-check">${icons.finished}</span>
              <div class="finished-row-copy"><strong>${escapeHtml(challenge.title)}</strong><span>${new Date(challenge.finished_at || challenge.added_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
              <button class="bookmark-button" type="button" aria-label="Save ${escapeHtml(challenge.title)}">${icons.bookmark}</button>
              <button class="redo-button" type="button" data-id="${challenge.id}">Redo</button>
            </article>
          `).join('') : '<p class="empty-state">Complete a challenge and it will appear here.</p>'}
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
    button.addEventListener('click', () => redoChallenge(button.dataset.id));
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
        <div class="active-list">
          ${challengeProgress.active.length > 0 ? challengeProgress.active.map((challenge) => `
            <article class="active-card" data-id="${challenge.id}">
              <div class="active-title-row"><h2>${escapeHtml(challenge.title)}</h2><button class="bookmark-button" type="button" aria-label="Save ${escapeHtml(challenge.title)}">${icons.bookmark}</button></div>
              <button class="active-details" type="button">View details</button>
              <div class="active-actions"><button class="cancel-button" type="button">Cancel</button><button class="done-button" type="button">Done</button></div>
            </article>
          `).join('') : '<p class="empty-state">Add a daily challenge to see it here.</p>'}
        </div>
      </section>
      ${navigationMarkup('Active')}
    </main>
  `;
  document.querySelectorAll('.active-card').forEach((card) => {
    const challenge = challengeProgress.active.find((item) => item.id === card.dataset.id);
    card.querySelector('.active-details').addEventListener('click', () => renderDetail(challenge?.challenge_key));
    card.querySelector('.cancel-button').addEventListener('click', () => cancelChallenge(card.dataset.id));
    card.querySelector('.done-button').addEventListener('click', () => finishChallenge(card.dataset.id));
    card.querySelector('.bookmark-button').addEventListener('click', (event) => {
      event.currentTarget.classList.toggle('saved');
      showToast(event.currentTarget.classList.contains('saved') ? 'Challenge saved' : 'Challenge removed from saved');
    });
  });
  bindNavigation();
}

function getDetailForChallenge(challengeKey) {
  const challenge = challenges.find((item) => item.key === challengeKey);
  if (!challengeKey || challengeKey === detailContent.key) return detailContent;
  if (challenge) return { ...detailContent, key: challenge.key, title: challenge.title, points: challenge.points };
  const activeChallenge = challengeProgress.active.find((item) => item.challenge_key === challengeKey);
  if (activeChallenge) return { ...detailContent, key: activeChallenge.challenge_key, title: activeChallenge.title, points: activeChallenge.points };
  return detailContent;
}

function renderDetail(challengeKey) {
  const content = getDetailForChallenge(challengeKey);
  app.innerHTML = `
    <main class="app-shell detail-shell">
      <section class="content detail-content" aria-label="Challenge details">
        <div class="detail-heading"><button class="back-button" type="button" aria-label="Back to daily challenges">${icons.back}</button><h1>${escapeHtml(content.title)}</h1></div>
        <p class="detail-description">${escapeHtml(content.description)}</p>
        <div class="detail-points"><strong>+${content.points} point${content.points === 1 ? '' : 's'}</strong><span>when this challenge is completed</span></div>
        <div class="accordion-list"><div class="accordion-item"><button class="accordion-trigger" type="button" aria-expanded="false"><span>Environmental impact</span>${icons.chevron}</button><p class="accordion-copy">${escapeHtml(content.impact)}</p></div><div class="accordion-item"><button class="accordion-trigger" type="button" aria-expanded="false"><span>More info</span>${icons.chevron}</button><p class="accordion-copy">${escapeHtml(content.info)}</p></div></div>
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
  document.querySelector('.challenge-added').addEventListener('click', async () => {
    const didSave = await saveChallenge(content);
    if (didSave) renderActive();
  });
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
      else if (label === 'Goals') renderGoal();
      else showToast(`${label} selected`);
    });
  });
}

function bindDailyInteractions() {
  document.querySelector('.saved-filter').addEventListener('click', () => showToast('Showing active challenges'));
  document.querySelectorAll('.challenge-card').forEach((card) => {
    const challenge = challenges[Number(card.dataset.index)];
    const addButton = card.querySelector('.add-button');
    const bookmarkButton = card.querySelector('.bookmark-button');
    card.querySelector('.details-button').addEventListener('click', () => renderDetail(challenge.key));
    bookmarkButton.addEventListener('click', () => {
      bookmarkButton.classList.toggle('saved');
      showToast(bookmarkButton.classList.contains('saved') ? 'Challenge saved' : 'Challenge removed from saved');
    });
    addButton.addEventListener('click', async () => {
      if (addButton.classList.contains('added')) return;
      addButton.disabled = true;
      const didSave = await saveChallenge(challenge);
      if (didSave) {
        addButton.classList.add('added');
        addButton.textContent = 'Added';
        addButton.setAttribute('aria-pressed', 'true');
        const remainingCount = document.querySelector('#remaining-count');
        remainingCount.textContent = String(Math.max(0, Number(remainingCount.textContent) - 1));
        document.querySelector('.saved-filter span').textContent = `Saved ${challengeProgress.active.length}`;
        showToast(`${challenge.title} added to your day`);
      } else {
        addButton.disabled = false;
      }
    });
  });
}

renderHome();
loadDailyGoal();
loadChallengeProgress();
