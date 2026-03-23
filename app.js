// ===================================================
// APP.JS — Enhanced Shell with Progress, Levels & Achievements
// ===================================================

// ---- State ----
let currentLang = localStorage.getItem('opemath-lang') || 'en';
let stars = JSON.parse(localStorage.getItem('opemath-stars') || '[]');
let badges = JSON.parse(localStorage.getItem('opemath-badges') || '[]');
let currentGameIdx = null;
let gameProgress = { current: 0, total: 1 };
let currentHint = null;

// Achievement definitions
const ACHIEVEMENTS = {
  firstStar: { id: 'firstStar', icon: '⭐', nameEn: 'First Steps', nameFr: 'Premiers Pas', descEn: 'Complete your first game', descFr: 'Termine ton premier jeu' },
  fiveStars: { id: 'fiveStars', icon: '🌟', nameEn: 'Rising Star', nameFr: 'Étoile Montante', descEn: 'Complete 5 games', descFr: 'Termine 5 jeux' },
  tenStars: { id: 'tenStars', icon: '💫', nameEn: 'Math Master', nameFr: 'Maître des Maths', descEn: 'Complete 10 games', descFr: 'Termine 10 jeux' },
  allStars: { id: 'allStars', icon: '🏆', nameEn: 'Champion', nameFr: 'Champion', descEn: 'Complete all 18 games', descFr: 'Termine les 18 jeux' },
  stage1Complete: { id: 'stage1Complete', icon: '🌱', nameEn: 'Discovery Complete', nameFr: 'Découverte Terminée', descEn: 'Complete Stage 1', descFr: 'Termine l\'Étape 1' },
  stage2Complete: { id: 'stage2Complete', icon: '🎯', nameEn: 'Practice Champion', nameFr: 'Champion de l\'Entraînement', descEn: 'Complete Stage 2', descFr: 'Termine l\'Étape 2' },
  stage3Complete: { id: 'stage3Complete', icon: '⚡', nameEn: 'Mastery Achieved', nameFr: 'Maîtrise Atteinte', descEn: 'Complete Stage 3', descFr: 'Termine l\'Étape 3' },
  speedDemon: { id: 'speedDemon', icon: '⚡', nameEn: 'Speed Demon', nameFr: 'Démon de Vitesse', descEn: 'Complete a timed challenge', descFr: 'Termine un défi chronométré' },
  perfectScore: { id: 'perfectScore', icon: '💯', nameEn: 'Perfect Score', nameFr: 'Score Parfait', descEn: 'Get all answers correct', descFr: 'Toutes les bonnes réponses' },
};

// Game stages configuration
const GAME_STAGES = {
  1: [0, 1, 2, 3],      // Discover: Games 1-4
  2: [4, 5, 6, 7, 8],   // Practice: Games 5-9
  3: [9, 10, 11, 12, 13], // Master: Games 10-14
  4: [14, 15, 16, 17],  // Expert: Games 15-18
};

// ---- Shortcuts ----
const $ = id => document.getElementById(id);
const L = () => LANG[currentLang];

// ---- Language ----
function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('opemath-lang', lang);
  document.documentElement.lang = lang;
  applyLang();
}

function applyLang() {
  const l = L();
  $('app-title').textContent = l.appTitle;
  $('map-title').textContent = l.mapTitle;
  $('map-subtitle').textContent = l.mapSubtitle;
  $('back-label').textContent = l.backLabel;
  $('stars-label').textContent = l.starsLabel || '/ 18';
  $('lang-toggle').textContent = l.langToggle;
  $('level-text').textContent = l.levelLabel ? l.levelLabel.replace('{level}', getCurrentLevel()) : `Level ${getCurrentLevel()}`;
  $('hint-label').textContent = l.hintBtn || 'Hint';
  
  // Stage labels
  for (let i = 1; i <= 4; i++) {
    const labelEl = $(`stage-${i}-label`);
    if (labelEl && l.stageLabels) {
      labelEl.textContent = l.stageLabels[i - 1];
    }
    const titleEl = $(`stage-title-${i}`);
    if (titleEl && l.stageTitles) {
      titleEl.textContent = l.stageTitles[i - 1];
    }
    const descEl = $(`stage-desc-${i}`);
    if (descEl && l.stageDescs) {
      descEl.textContent = l.stageDescs[i - 1];
    }
  }
  
  // Hint modal
  $('hint-title').textContent = l.hintTitle || 'Need a Hint?';
  $('hint-text').textContent = l.hintIntro || 'Remember PEMDAS:';
  
  // Celebration modal
  $('celebration-title').textContent = l.celebrationTitle || 'Amazing!';
  $('celebration-msg').textContent = l.celebrationMsg || 'You\'ve mastered this challenge!';
  
  renderGrid();
  updateLevelDisplay();
  if (currentGameIdx !== null) renderGame(currentGameIdx);
}

$('lang-toggle').addEventListener('click', () => setLang(currentLang === 'en' ? 'fr' : 'en'));

// ---- Progress & Levels ----
function getCurrentLevel() {
  const starCount = stars.length;
  if (starCount >= 18) return 5;
  if (starCount >= 12) return 4;
  if (starCount >= 7) return 3;
  if (starCount >= 3) return 2;
  return 1;
}

function getLevelTitle() {
  const l = L();
  const titles = l.levelTitles || ['Beginner', 'Learner', 'Practitioner', 'Master', 'Champion'];
  return titles[getCurrentLevel() - 1];
}

function updateLevelDisplay() {
  const level = getCurrentLevel();
  const levelBadge = $('level-badge');
  const levelText = $('level-text');
  
  if (levelText) {
    levelText.textContent = `${l.levelLabel ? l.levelLabel.replace('{level}', level) : `Level ${level}`} • ${getLevelTitle()}`;
  }
  
  // Update progress ring
  const totalGames = L().games.length;
  const progressPercent = Math.round((stars.length / totalGames) * 100);
  const progressFill = $('progress-fill');
  const progressText = $('progress-text');
  
  if (progressFill) {
    progressFill.setAttribute('stroke-dasharray', `${progressPercent}, 100`);
  }
  if (progressText) {
    progressText.textContent = `${progressPercent}%`;
  }
  
  // Update learning path
  updateLearningPath();
}

function updateLearningPath() {
  const stages = [1, 2, 3, 4];
  let currentStage = 1;
  
  for (let stage of stages) {
    const stageGames = GAME_STAGES[stage];
    const completedInStage = stageGames.filter(idx => stars.includes(idx)).length;
    const node = document.querySelector(`.path-node[data-stage="${stage}"]`);
    const line = stage < 4 ? $(`line-${stage}`) : null;
    
    if (node) {
      node.classList.remove('active', 'completed');
      if (completedInStage === stageGames.length) {
        node.classList.add('completed');
        if (line) line.classList.add('completed');
      } else if (completedInStage > 0 || stage === 1) {
        currentStage = stage;
        node.classList.add('active');
      }
    }
  }
  
  // Update stage sections
  for (let stage of stages) {
    const section = document.querySelector(`.stage-section[data-stage="${stage}"]`);
    if (section) {
      const stageGames = GAME_STAGES[stage];
      const prevStage = stage - 1;
      const prevStageGames = prevStage > 0 ? GAME_STAGES[prevStage] : [];
      const prevCompleted = prevStageGames.filter(idx => stars.includes(idx)).length;
      const isLocked = prevStage > 0 && prevCompleted < prevStageGames.length;
      
      if (isLocked) {
        section.classList.add('locked');
      } else {
        section.classList.remove('locked');
      }
    }
  }
}

function updateStarsUI() {
  $('stars-count').textContent = stars.length;
  updateLevelDisplay();
}

function awardStar(gameIdx) {
  if (!stars.includes(gameIdx)) {
    stars.push(gameIdx);
    localStorage.setItem('opemath-stars', JSON.stringify(stars));
    updateStarsUI();
    renderGrid();
    launchConfetti();
    checkAchievements();
  }
}

// ---- Achievements ----
function checkAchievements() {
  const newAchievements = [];
  const starCount = stars.length;
  
  // Check star-based achievements
  if (starCount >= 1 && !badges.includes('firstStar')) newAchievements.push('firstStar');
  if (starCount >= 5 && !badges.includes('fiveStars')) newAchievements.push('fiveStars');
  if (starCount >= 10 && !badges.includes('tenStars')) newAchievements.push('tenStars');
  if (starCount >= 18 && !badges.includes('allStars')) newAchievements.push('allStars');
  
  // Check stage completions
  for (let stage = 1; stage <= 4; stage++) {
    const stageGames = GAME_STAGES[stage];
    const completedInStage = stageGames.filter(idx => stars.includes(idx)).length;
    const achievementId = `stage${stage}Complete`;
    if (completedInStage === stageGames.length && !badges.includes(achievementId)) {
      newAchievements.push(achievementId);
    }
  }
  
  // Show new achievements
  newAchievements.forEach((achievementId, index) => {
    badges.push(achievementId);
    setTimeout(() => showAchievement(achievementId), index * 1500);
  });
  
  if (newAchievements.length > 0) {
    localStorage.setItem('opemath-badges', JSON.stringify(badges));
  }
}

function showAchievement(achievementId) {
  const achievement = ACHIEVEMENTS[achievementId];
  if (!achievement) return;
  
  const banner = $('achievement-banner');
  const text = $('achievement-text');
  const l = L();
  
  text.textContent = `${achievement.icon} ${currentLang === 'en' ? achievement.nameEn : achievement.nameFr} ${l.unlocked || 'Unlocked!'}`;
  banner.classList.remove('hidden');
  banner.classList.add('show');
  
  setTimeout(() => {
    banner.classList.remove('show');
    setTimeout(() => banner.classList.add('hidden'), 500);
  }, 3500);
}

// ---- Game Grid ----
function renderGrid() {
  const games = L().games;
  const stages = [1, 2, 3, 4];
  
  stages.forEach(stage => {
    const grid = $(`games-grid-${stage}`);
    if (!grid) return;
    
    const stageGames = GAME_STAGES[stage];
    const gamesInStage = stageGames.map(idx => ({ ...games[idx], realIdx: idx }));
    
    grid.innerHTML = gamesInStage.map((g) => `
      <div class="game-card${stars.includes(g.realIdx) ? ' earned' : ''}" data-color="${g.color}" data-idx="${g.realIdx}" role="button" tabindex="0" aria-label="${g.title}">
        <span class="card-emoji">${g.emoji}</span>
        <div class="card-num">${g.stageNum < 10 ? '0' : ''}${g.stageNum}</div>
        <div class="card-title">${g.title}</div>
        <div class="card-star">⭐</div>
      </div>`).join('');
    
    grid.querySelectorAll('.game-card').forEach(card => {
      const go = () => openGame(Number(card.dataset.idx));
      card.addEventListener('click', go);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(); });
    });
  });
}

// ---- Navigation ----
function openGame(idx) {
  currentGameIdx = idx;
  $('game-map').classList.add('hidden');
  $('game-panel').classList.remove('hidden');
  const g = L().games[idx];
  $('panel-game-tag').textContent = `${g.emoji} ${g.short || g.title}`;
  gameProgress = { current: 0, total: g.totalSteps || 3 };
  updateGameProgress();
  renderGame(idx);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToMap() {
  currentGameIdx = null;
  $('game-panel').classList.add('hidden');
  $('game-map').classList.remove('hidden');
  $('celebration-modal').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$('back-btn').addEventListener('click', goToMap);

$('next-btn') && $('next-btn').addEventListener('click', () => {
  if (currentGameIdx !== null) {
    const next = (currentGameIdx + 1) % L().games.length;
    openGame(next);
  }
});

// ---- Hint System ----
$('hint-btn').addEventListener('click', () => {
  const hintModal = $('hint-modal');
  hintModal.classList.remove('hidden');
});

$('hint-close').addEventListener('click', () => {
  $('hint-modal').classList.add('hidden');
});

// Close modals on background click
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal && !modal.classList.contains('celebration')) {
      modal.classList.add('hidden');
    }
  });
});

// ---- Render a Game ----
function renderGame(idx) {
  const l = L();
  const gd = l.games[idx];
  const content = $('game-content');
  content.innerHTML = '';
  content.style.animation = 'none';
  void content.offsetWidth;
  content.style.animation = '';
  
  // Set hint for this game
  currentHint = gd.hint || null;
  
  const renderer = GAME_RENDERERS[idx];
  if (renderer) {
    renderer(content, l, gd, () => showScoreScreen(idx), updateGameProgress);
  }
}

function updateGameProgress(current, total) {
  if (current !== undefined && total !== undefined) {
    gameProgress = { current, total };
  }
  const percent = total ? (current / total) * 100 : 0;
  const fill = $('game-progress-fill');
  if (fill) {
    fill.style.width = `${percent}%`;
  }
}

// ---- Score Screen ----
function showScoreScreen(gameIdx) {
  awardStar(gameIdx);
  const l = L();
  const nextIdx = (gameIdx + 1) % l.games.length;
  const nextGame = l.games[nextIdx];
  
  // Show celebration modal
  const modal = $('celebration-modal');
  const statsContainer = $('celebration-stats');
  
  statsContainer.innerHTML = `
    <div class="stat-item">
      <span class="stat-value">${stars.length}</span>
      <span class="stat-label">${l.statsStars || 'Stars'}</span>
    </div>
    <div class="stat-item">
      <span class="stat-value">${getCurrentLevel()}</span>
      <span class="stat-label">${l.statsLevel || 'Level'}</span>
    </div>
    <div class="stat-item">
      <span class="stat-value">${Math.round((stars.length / l.games.length) * 100)}%</span>
      <span class="stat-label">${l.statsProgress || 'Progress'}</span>
    </div>
  `;
  
  modal.classList.remove('hidden');
  
  $('celebration-map').onclick = goToMap;
  $('celebration-next').onclick = () => {
    modal.classList.add('hidden');
    openGame(nextIdx);
  };
}

// ---- Confetti ----
const canvas = $('confetti-canvas');
const ctx = canvas.getContext('2d');
let confettiParticles = [];
let confettiRAF = null;

function launchConfetti() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  confettiParticles = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: -10 - Math.random() * 100,
    r: 4 + Math.random() * 8,
    d: Math.random() * 80,
    color: `hsl(${Math.floor(Math.random() * 360)},90%,60%)`,
    tilt: Math.random() * 10 - 10,
    tiltAngle: 0,
    tiltAngleDelta: 0.07 + Math.random() * 0.05,
    vx: Math.random() * 2 - 1,
    vy: 2 + Math.random() * 4,
    life: 1,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
  }));
  if (confettiRAF) cancelAnimationFrame(confettiRAF);
  drawConfetti();
  setTimeout(() => { 
    cancelAnimationFrame(confettiRAF); 
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
  }, 3500);
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiParticles.forEach(p => {
    p.tiltAngle += p.tiltAngleDelta;
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.d) * 0.5;
    p.tilt = Math.sin(p.tiltAngle) * 15;
    p.rotation += p.rotationSpeed;
    
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
    ctx.restore();
  });
  confettiParticles = confettiParticles.filter(p => p.y < canvas.height + 20);
  if (confettiParticles.length) confettiRAF = requestAnimationFrame(drawConfetti);
}

// Resize canvas on window resize
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

// ---- Init ----
function init() {
  applyLang();
  updateStarsUI();
  renderGrid();
  checkAchievements();
  initOfflineDetection();
  initInstallBanner();
}

// ---- iOS Install Banner ----
function initInstallBanner() {
  const banner = $('install-banner');
  const closeBtn = $('install-close');
  const installTitle = $('install-title');
  const installHint = $('install-hint');
  
  if (!banner) return;
  
  // Apply translations
  if (installTitle) installTitle.textContent = L().installTitle;
  if (installHint) {
    // Replace the ⎋ placeholder with styled version
    const hintText = L().installHint;
    if (currentLang === 'fr') {
      installHint.innerHTML = 'Tape <span class="share-icon">⎋</span> puis "Ajouter à l\'écran d\'accueil"';
    } else {
      installHint.innerHTML = 'Tap <span class="share-icon">⎋</span> then "Add to Home Screen"';
    }
  }
  
  // Check if already installed (standalone mode)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
    || window.navigator.standalone === true;
  
  // Check if already dismissed
  const isDismissed = localStorage.getItem('opemath-install-dismissed') === 'true';
  
  // Check if it's iOS
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  
  // Show banner only on iOS, not installed, not dismissed
  if (isIOS && !isStandalone && !isDismissed) {
    // Show after a short delay
    setTimeout(() => {
      banner.classList.remove('hidden');
    }, 2000);
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      banner.classList.add('hidden');
      localStorage.setItem('opemath-install-dismissed', 'true');
    });
  }
}

// ---- Offline Detection ----
function initOfflineDetection() {
  const offlineIndicator = $('offline-indicator');
  if (!offlineIndicator) return;
  
  function updateOnlineStatus() {
    if (navigator.onLine) {
      offlineIndicator.classList.add('hidden');
    } else {
      offlineIndicator.classList.remove('hidden');
    }
  }
  
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  
  // Check initial state
  updateOnlineStatus();
}

init();
