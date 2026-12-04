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

const defaultProfile = { name: 'Sandro', username: 'sandro', email: '' };
const defaultFriends = [
  { id: 'nicola', display_name: 'Nicola', username: 'nicola' },
  { id: 'xavier', display_name: 'Xavier', username: 'xavier' },
  { id: 'alice', display_name: 'Alice', username: 'alice' }
];
const initialDemoChallengeProgress = {
  active: [{ id: 'demo-plant-based-meal', challenge_key: 'plant-based-meal', title: 'Plant based meal', points: 1, status: 'active', added_at: '2026-12-01T12:00:00.000Z', finished_at: null }],
  finished: [
    { id: 'demo-screen-break', challenge_key: 'screen-break', title: 'Screen break', points: 1, status: 'finished', added_at: '2026-11-30T12:00:00.000Z', finished_at: '2026-11-30T12:00:00.000Z' },
    { id: 'demo-walk-30-minutes', challenge_key: 'walk-30-minutes', title: 'Walk 30 minutes', points: 2, status: 'finished', added_at: '2026-11-30T12:00:00.000Z', finished_at: '2026-11-30T12:00:00.000Z' }
  ]
};

const app = document.querySelector('#root');
const challengeProgressStorageKey = 'betterday-challenge-progress';
const savedChallengesStorageKey = 'betterday-saved-challenges';
let challengeProgress = readLocalChallengeProgress();
let savedChallengeKeys = readLocalSavedChallengeKeys();
let dailyGoal = readLocalDailyGoal();
let profileData = readLocalProfile();
let friends = readLocalFriends();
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
  saveLocalChallengeProgress();
}

function activeChallengeKeys() {
  return new Set(challengeProgress.active.map((challenge) => challenge.challenge_key));
}

function readLocalDailyGoal() {
  const storedGoal = Number(localStorage.getItem('betterday-daily-goal'));
  return storedGoal >= 1 && storedGoal <= 20 ? storedGoal : 5;
}

function readLocalChallengeProgress() {
  try {
    const storedProgress = JSON.parse(localStorage.getItem(challengeProgressStorageKey) || 'null');
    if (storedProgress && Array.isArray(storedProgress.active) && Array.isArray(storedProgress.finished)) return storedProgress;
  } catch {
    return { active: [], finished: [] };
  }
  return { active: [], finished: [] };
}

function saveLocalChallengeProgress() {
  localStorage.setItem(challengeProgressStorageKey, JSON.stringify(challengeProgress));
}

function readLocalSavedChallengeKeys() {
  try {
    const storedKeys = JSON.parse(localStorage.getItem(savedChallengesStorageKey) || '[]');
    if (Array.isArray(storedKeys) && storedKeys.every((key) => typeof key === 'string')) return new Set(storedKeys);
  } catch {
    return new Set();
  }
  return new Set();
}

function saveLocalSavedChallengeKeys() {
  localStorage.setItem(savedChallengesStorageKey, JSON.stringify([...savedChallengeKeys]));
}

function toggleSavedChallenge(challengeKey) {
  if (savedChallengeKeys.has(challengeKey)) {
    savedChallengeKeys.delete(challengeKey);
  } else {
    savedChallengeKeys.add(challengeKey);
  }
  saveLocalSavedChallengeKeys();
  return savedChallengeKeys.has(challengeKey);
}

function readLocalProfile() {
  try {
    const storedProfile = JSON.parse(localStorage.getItem('betterday-profile') || 'null');
    if (storedProfile && typeof storedProfile.name === 'string' && typeof storedProfile.username === 'string' && typeof storedProfile.email === 'string') {
      return storedProfile;
    }
  } catch {
    return { ...defaultProfile };
  }
  return { ...defaultProfile };
}

function readLocalFriends() {
  try {
    const storedFriends = JSON.parse(localStorage.getItem('betterday-friends') || 'null');
    if (Array.isArray(storedFriends) && storedFriends.every((friend) => friend && typeof friend.id === 'string' && typeof friend.display_name === 'string' && typeof friend.username === 'string')) {
      return storedFriends;
    }
  } catch {
    return defaultFriends.map((friend) => ({ ...friend }));
  }
  return defaultFriends.map((friend) => ({ ...friend }));
}

function saveLocalProfile() {
  localStorage.setItem('betterday-profile', JSON.stringify(profileData));
}

function saveLocalFriends() {
  localStorage.setItem('betterday-friends', JSON.stringify(friends));
}

function resetDemoData() {
  dailyGoal = 5;
  challengeProgress = {
    active: initialDemoChallengeProgress.active.map((challenge) => ({ ...challenge })),
    finished: initialDemoChallengeProgress.finished.map((challenge) => ({ ...challenge }))
  };
  savedChallengeKeys = new Set();
  profileData = { ...defaultProfile };
  friends = defaultFriends.map((friend) => ({ ...friend }));
  localStorage.setItem('betterday-daily-goal', String(dailyGoal));
  saveLocalChallengeProgress();
  saveLocalSavedChallengeKeys();
  saveLocalProfile();
  saveLocalFriends();
  renderProfile();
  showToast('Demo data reset');
}

async function loadDailyGoal() {
  if (localStorage.getItem('betterday-daily-goal') !== null || !supabase) return;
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
  if (document.querySelector('.home-content')) renderHome();
}

async function saveDailyGoal(target) {
  dailyGoal = target;
  localStorage.setItem('betterday-daily-goal', String(target));
  return true;
}

async function loadProfileData() {
  if (localStorage.getItem('betterday-profile') !== null || localStorage.getItem('betterday-friends') !== null || !supabase) return;
  const [{ data: profile, error: profileError }, { data: friendRows, error: friendsError }] = await Promise.all([
    supabase.from('profile_settings').select('name, username, email').eq('id', 1).maybeSingle(),
    supabase.from('profile_friends').select('id, display_name, username').order('added_at', { ascending: true })
  ]);

  if (profileError || friendsError || !profile || !Array.isArray(friendRows)) {
    showToast('Profile could not be loaded');
    return;
  }

  profileData = { name: profile.name, username: profile.username, email: profile.email };
  friends = friendRows;
  saveLocalProfile();
  saveLocalFriends();
  if (document.querySelector('.profile-content')) renderProfile();
}

async function saveProfile(nextProfile) {
  if (!nextProfile.name || !nextProfile.username) {
    showToast('Name and username are required');
    return false;
  }

  if (!supabase) {
    profileData = nextProfile;
    saveLocalProfile();
    return true;
  }

  const { data, error } = await supabase
    .from('profile_settings')
    .update({ ...nextProfile, updated_at: new Date().toISOString() })
    .eq('id', 1)
    .select('name, username, email')
    .maybeSingle();

  if (error || !data) {
    showToast('Profile could not be saved');
    return false;
  }

  profileData = data;
  saveLocalProfile();
  return true;
}

async function addFriend(username) {
  const normalizedUsername = username.trim().replace(/^@/, '').toLowerCase();
  if (!normalizedUsername) {
    showToast('Enter a username');
    return false;
  }
  if (friends.some((friend) => friend.username.toLowerCase() === normalizedUsername)) {
    showToast('That friend is already added');
    return false;
  }

  const displayName = normalizedUsername.charAt(0).toUpperCase() + normalizedUsername.slice(1);
  if (!supabase) {
    friends = [...friends, { id: `${normalizedUsername}-${Date.now()}`, display_name: displayName, username: normalizedUsername }];
    saveLocalFriends();
    return true;
  }

  const { data, error } = await supabase
    .from('profile_friends')
    .insert({ display_name: displayName, username: normalizedUsername })
    .select('id, display_name, username')
    .maybeSingle();

  if (error || !data) {
    showToast('Friend could not be added');
    return false;
  }

  friends = [...friends, data];
  saveLocalFriends();
  return true;
}

async function removeFriend(friendId) {
  if (supabase) {
    const { error } = await supabase.from('profile_friends').delete().eq('id', friendId);
    if (error) {
      showToast('Friend could not be removed');
      return false;
    }
  }

  friends = friends.filter((friend) => String(friend.id) !== String(friendId));
  saveLocalFriends();
  return true;
}

async function loadChallengeProgress() {
  if (localStorage.getItem(challengeProgressStorageKey) !== null || !supabase) return;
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
  saveLocalChallengeProgress();
  if (document.querySelector('.home-content')) renderHome();
}

function createLocalChallengeId(challengeKey) {
  return typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${challengeKey}-${Date.now()}`;
}

async function saveChallenge(challenge) {
  const existing = [...challengeProgress.active, ...challengeProgress.finished].find((item) => item.challenge_key === challenge.key);
  const localRow = existing
    ? { ...existing, title: challenge.title, points: challenge.points, status: 'active', finished_at: null }
    : { id: createLocalChallengeId(challenge.key), challenge_key: challenge.key, title: challenge.title, points: challenge.points, status: 'active', added_at: new Date().toISOString(), finished_at: null };
  replaceProgressRow(localRow);
  return true;
}

async function finishChallenge(challengeId) {
  const challenge = challengeProgress.active.find((item) => item.id === challengeId);
  if (!challenge) return;
  replaceProgressRow({ ...challenge, status: 'finished', finished_at: new Date().toISOString() });
  renderFinished();
  showToast('Challenge marked as finished');
}

async function cancelChallenge(challengeId) {
  const challengeExists = challengeProgress.active.some((challenge) => challenge.id === challengeId);
  if (!challengeExists) return;
  challengeProgress.active = challengeProgress.active.filter((challenge) => challenge.id !== challengeId);
  saveLocalChallengeProgress();
  renderActive();
  showToast('Challenge cancelled');
}

async function redoChallenge(challengeId) {
  const challenge = challengeProgress.finished.find((item) => item.id === challengeId);
  if (!challenge) return;
  replaceProgressRow({ ...challenge, status: 'active', finished_at: null });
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
      showToast('Goal saved');
    }
  });
  updateGoalDisplay();
  bindNavigation();
}

function renderProfile() {
  app.innerHTML = `
    <main class="app-shell">
      <section class="content profile-content" aria-label="Profile">
        <h1>Profile</h1>
        <form class="profile-card profile-form">
          <label class="profile-field"><span>Name</span><input name="name" type="text" value="${escapeHtml(profileData.name)}" autocomplete="name" /></label>
          <label class="profile-field"><span>Username</span><input name="username" type="text" value="${escapeHtml(profileData.username)}" autocomplete="username" /></label>
          <label class="profile-field"><span>Email address</span><input name="email" type="email" value="${escapeHtml(profileData.email)}" autocomplete="email" /></label>
          <button class="profile-save-button" type="submit">Save profile</button>
        </form>
        <section class="friends-card" aria-label="Friends">
          <h2>Friends <span>${friends.length}</span></h2>
          <form class="friend-form">
            <input name="friendUsername" type="text" placeholder="Friend's username" aria-label="Friend's username" />
            <button type="submit">Add</button>
          </form>
          <div class="friends-list">
            ${friends.length > 0 ? friends.map((friend) => `
              <div class="friend-row">
                <div><strong>${escapeHtml(friend.display_name)}</strong><span>@${escapeHtml(friend.username)}</span></div>
                <button class="remove-friend-button" type="button" data-id="${escapeHtml(friend.id)}">Remove</button>
              </div>
            `).join('') : '<p class="empty-state">Add a friend to see them here.</p>'}
          </div>
        </section>
        <button class="reset-demo-button" type="button">Reset demo data</button>
      </section>
      ${navigationMarkup('Profile')}
    </main>
  `;

  document.querySelector('.profile-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const didSave = await saveProfile({
      name: String(formData.get('name') || '').trim(),
      username: String(formData.get('username') || '').trim(),
      email: String(formData.get('email') || '').trim()
    });
    if (didSave) showToast('Profile saved');
  });
  document.querySelector('.friend-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const didAdd = await addFriend(String(formData.get('friendUsername') || ''));
    if (didAdd) {
      renderProfile();
      showToast('Friend added');
    }
  });
  document.querySelectorAll('.remove-friend-button').forEach((button) => {
    button.addEventListener('click', async () => {
      const didRemove = await removeFriend(button.dataset.id);
      if (didRemove) {
        renderProfile();
        showToast('Friend removed');
      }
    });
  });
  document.querySelector('.reset-demo-button').addEventListener('click', resetDemoData);
  bindNavigation();
}

function renderDaily(showSavedOnly = false) {
  const activeKeys = activeChallengeKeys();
  const visibleChallenges = showSavedOnly ? challenges.filter((challenge) => savedChallengeKeys.has(challenge.key)) : challenges;
  const addedCount = challenges.filter((challenge) => activeKeys.has(challenge.key)).length;
  const remainingCount = Math.max(0, 9 - addedCount);

  app.innerHTML = `
    <main class="app-shell">
      <section class="content" aria-label="Daily challenges">
        <h1>Daily challenges</h1>
        <p class="intro">Choose a challenge<br />for your day.</p>
        <div class="challenge-meta"><button class="saved-filter ${showSavedOnly ? 'active' : ''}" type="button" aria-pressed="${showSavedOnly}">${icons.bookmark}<span>Saved ${savedChallengeKeys.size}</span></button><span class="remaining"><strong id="remaining-count">${remainingCount}</strong> remaining today</span></div>
        <div class="challenge-list">
          ${visibleChallenges.length > 0 ? visibleChallenges.map((challenge) => {
            const isAdded = activeKeys.has(challenge.key);
            const isSaved = savedChallengeKeys.has(challenge.key);
            return `
              <article class="challenge-card" data-key="${escapeHtml(challenge.key)}">
                <div class="challenge-topline"><h2>${escapeHtml(challenge.title)}</h2><span class="points">+${challenge.points}</span><button class="bookmark-button ${isSaved ? 'saved' : ''}" type="button" data-key="${escapeHtml(challenge.key)}" aria-label="Save ${escapeHtml(challenge.title)}" aria-pressed="${isSaved}">${icons.bookmark}</button></div>
                <div class="challenge-actions"><button class="details-button" type="button">View details</button><button class="add-button ${isAdded ? 'added' : ''}" type="button" aria-pressed="${isAdded}">${isAdded ? 'Added' : 'Add challenge'}</button></div>
              </article>
            `;
          }).join('') : '<p class="empty-saved">Bookmark a challenge to see it here.</p>'}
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
          ${challengeProgress.finished.length > 0 ? challengeProgress.finished.map((challenge) => `
            <article class="finished-row">
              <span class="finished-check">${icons.finished}</span>
              <div class="finished-row-copy"><strong>${escapeHtml(challenge.title)}</strong><span>${new Date(challenge.finished_at || challenge.added_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
              <button class="bookmark-button ${savedChallengeKeys.has(challenge.challenge_key) ? 'saved' : ''}" type="button" data-key="${escapeHtml(challenge.challenge_key)}" aria-label="Save ${escapeHtml(challenge.title)}" aria-pressed="${savedChallengeKeys.has(challenge.challenge_key)}">${icons.bookmark}</button>
              <button class="redo-button" type="button" data-id="${escapeHtml(challenge.id)}">Redo</button>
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
  document.querySelectorAll('.finished-row .bookmark-button').forEach((button) => {
    button.addEventListener('click', () => {
      const isSaved = toggleSavedChallenge(button.dataset.key);
      button.classList.toggle('saved', isSaved);
      button.setAttribute('aria-pressed', String(isSaved));
      showToast(isSaved ? 'Challenge saved' : 'Challenge removed from saved');
    });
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
            <article class="active-card" data-id="${escapeHtml(challenge.id)}">
              <div class="active-title-row"><h2>${escapeHtml(challenge.title)}</h2><button class="bookmark-button ${savedChallengeKeys.has(challenge.challenge_key) ? 'saved' : ''}" type="button" data-key="${escapeHtml(challenge.challenge_key)}" aria-label="Save ${escapeHtml(challenge.title)}" aria-pressed="${savedChallengeKeys.has(challenge.challenge_key)}">${icons.bookmark}</button></div>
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
      const isSaved = toggleSavedChallenge(event.currentTarget.dataset.key);
      event.currentTarget.classList.toggle('saved', isSaved);
      event.currentTarget.setAttribute('aria-pressed', String(isSaved));
      showToast(isSaved ? 'Challenge saved' : 'Challenge removed from saved');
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
      else if (label === 'Profile') renderProfile();
      else showToast(`${label} selected`);
    });
  });
}

function bindDailyInteractions(showSavedOnly) {
  document.querySelector('.saved-filter').addEventListener('click', () => renderDaily(!showSavedOnly));
  document.querySelectorAll('.challenge-card').forEach((card) => {
    const challenge = challenges.find((item) => item.key === card.dataset.key);
    const addButton = card.querySelector('.add-button');
    const bookmarkButton = card.querySelector('.bookmark-button');
    card.querySelector('.details-button').addEventListener('click', () => renderDetail(challenge.key));
    bookmarkButton.addEventListener('click', () => {
      const isSaved = toggleSavedChallenge(challenge.key);
      if (showSavedOnly && !isSaved) {
        renderDaily(true);
      } else {
        bookmarkButton.classList.toggle('saved', isSaved);
        bookmarkButton.setAttribute('aria-pressed', String(isSaved));
      }
      showToast(isSaved ? 'Challenge saved' : 'Challenge removed from saved');
    });
    addButton.addEventListener('click', async () => {
      if (addButton.classList.contains('added')) return;
      addButton.disabled = true;
      const didSave = await saveChallenge(challenge);
      if (didSave) {
        addButton.classList.add('added');
        addButton.textContent = 'Added';
        addButton.setAttribute('aria-pressed', 'true');
        if (!addButton.isConnected) return;
        const remainingCount = document.querySelector('#remaining-count');
        if (remainingCount) remainingCount.textContent = String(Math.max(0, Number(remainingCount.textContent) - 1));
        showToast(`${challenge.title} added to your day`);
      } else {
        addButton.disabled = false;
      }
    });
  });
}

renderHome();
loadDailyGoal();
loadProfileData();
loadChallengeProgress();
