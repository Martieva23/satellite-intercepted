import { GAME_DATABASE, getRandomElements } from './database.js';
import { soundFX } from './audio.js';

// Stato globale dell'applicazione
const state = {
  players: JSON.parse(localStorage.getItem('satellite_players') || '["Marco", "Sara", "Luca", "Elena", "Davide", "Giulia"]'),
  settings: {
    optionCount: parseInt(localStorage.getItem('satellite_opt_count') || '8', 10),
    timerDuration: parseInt(localStorage.getItem('satellite_timer_dur') || '60', 10),
    soundEnabled: localStorage.getItem('satellite_sound') !== 'false'
  },
  game: {
    active: false,
    roles: {}, // { playerName: { role: 'archivist'|'loyalist'|'infiltrator', team: 'loyal'|'infiltrator' } }
    infiltrators: [],
    archivist: '',
    secretCombination: {
      luogo: '',
      epoca: '',
      oggetto: ''
    },
    rounds: [], // [{ category: 'luoghi', target: '', options: [], speakerOrder: [], chosen: '', winner: '' }]
    currentRoundIdx: 0,
    scores: { loyal: 0, infiltrators: 0 },
    passCurrentPlayerIdx: 0,
    timerInterval: null,
    timerSeconds: 60,
    timerRunning: false
  }
};

soundFX.enabled = state.settings.soundEnabled;

// Calcolo consigliato dei ruoli in base al numero di giocatori
function getRecommendedRoles(playerCount) {
  let infiltrators = 1;
  if (playerCount >= 6 && playerCount <= 8) {
    infiltrators = 2;
  } else if (playerCount >= 9) {
    infiltrators = 3;
  }
  const archivist = 1;
  const loyalists = Math.max(0, playerCount - infiltrators - archivist);
  return { archivist, loyalists, infiltrators };
}

// Navigazione tra le schermate
function showView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Salva giocatori nel local storage
function savePlayers() {
  localStorage.setItem('satellite_players', JSON.stringify(state.players));
  renderPlayerList();
  renderRoleDistribution();
}

// Render lista giocatori nella schermata Setup
function renderPlayerList() {
  const container = document.getElementById('player-list');
  const countBadge = document.getElementById('player-count-badge');
  if (!container) return;

  countBadge.textContent = `${state.players.length} Agenti`;
  container.innerHTML = '';

  state.players.forEach((name, index) => {
    const item = document.createElement('div');
    item.className = 'player-chip';
    item.innerHTML = `
      <span class="player-num">#${index + 1}</span>
      <span class="player-name">${escapeHtml(name)}</span>
      <button class="btn-remove-player" data-index="${index}" title="Rimuovi">×</button>
    `;
    container.appendChild(item);
  });

  // Listener per rimozione
  container.querySelectorAll('.btn-remove-player').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index, 10);
      if (state.players.length <= 4) {
        showToast("Servono almeno 4 agenti per la missione!", "warning");
        return;
      }
      soundFX.tap();
      state.players.splice(idx, 1);
      savePlayers();
    });
  });

  // Validazione bottone avvio
  const startBtn = document.getElementById('btn-start-game');
  if (startBtn) {
    startBtn.disabled = state.players.length < 4;
  }
}

// Render anteprima distribuzione ruoli
function renderRoleDistribution() {
  const container = document.getElementById('role-distribution-preview');
  if (!container) return;
  const count = state.players.length;
  const { archivist, loyalists, infiltrators } = getRecommendedRoles(count);

  container.innerHTML = `
    <div class="role-stat-card loyal">
      <div class="stat-icon">🛡️</div>
      <div class="stat-info">
        <div class="stat-title">Squadra Leale (${archivist + loyalists})</div>
        <div class="stat-detail">1 Archivista + ${loyalists} Agenti Leali</div>
      </div>
    </div>
    <div class="role-stat-card infiltrator">
      <div class="stat-icon">🎭</div>
      <div class="stat-info">
        <div class="stat-title">Squadra Infiltrati (${infiltrators})</div>
        <div class="stat-detail">${infiltrators} Sabotatori Segreti</div>
      </div>
    </div>
  `;
}

// Inizializza Nuova Partita
function startNewGame() {
  if (state.players.length < 4) {
    showToast("Aggiungi almeno 4 agenti per avviare la missione!", "warning");
    return;
  }

  soundFX.tap();

  // Assegnazione ruoli casuali
  const shuffledPlayers = [...state.players].sort(() => 0.5 - Math.random());
  const { infiltrators: infiltratorCount } = getRecommendedRoles(shuffledPlayers.length);

  state.game.archivist = shuffledPlayers[0];
  state.game.infiltrators = shuffledPlayers.slice(1, 1 + infiltratorCount);
  const loyalists = shuffledPlayers.slice(1 + infiltratorCount);

  state.game.roles = {};
  state.game.roles[state.game.archivist] = { role: 'archivist', team: 'loyal', label: "L'ARCHIVISTA" };
  
  state.game.infiltrators.forEach(p => {
    state.game.roles[p] = { role: 'infiltrator', team: 'infiltrator', label: "L'INFILTRATO" };
  });

  loyalists.forEach(p => {
    state.game.roles[p] = { role: 'loyalist', team: 'loyal', label: "AGENTE LEALE" };
  });

  // Generazione Coordinate Segrete ed Opzioni per i 3 Round
  const optCount = state.settings.optionCount;

  // 1. Luogo
  const luoghiPool = getRandomElements(GAME_DATABASE.luoghi, optCount);
  const secretLuogo = luoghiPool[Math.floor(Math.random() * luoghiPool.length)];

  // 2. Epoca
  const epochePool = getRandomElements(GAME_DATABASE.epoche, optCount);
  const secretEpoca = epochePool[Math.floor(Math.random() * epochePool.length)];

  // 3. Oggetto
  const oggettiPool = getRandomElements(GAME_DATABASE.oggetti, optCount);
  const secretOggetto = oggettiPool[Math.floor(Math.random() * oggettiPool.length)];

  state.game.secretCombination = {
    luogo: secretLuogo,
    epoca: secretEpoca,
    oggetto: secretOggetto
  };

  // Creazione strutture round
  state.game.rounds = [
    {
      id: 0,
      categoryName: 'Luogo Geografico',
      categoryKey: 'luoghi',
      icon: '🌍',
      target: secretLuogo,
      options: luoghiPool,
      speakerOrder: [...state.players].sort(() => 0.5 - Math.random()),
      chosen: null,
      winner: null
    },
    {
      id: 1,
      categoryName: 'Epoca Storica',
      categoryKey: 'epoche',
      icon: '⏳',
      target: secretEpoca,
      options: epochePool,
      speakerOrder: [...state.players].sort(() => 0.5 - Math.random()),
      chosen: null,
      winner: null
    },
    {
      id: 2,
      categoryName: 'Oggetto / Artefatto',
      categoryKey: 'oggetti',
      icon: '💎',
      target: secretOggetto,
      options: oggettiPool,
      speakerOrder: [...state.players].sort(() => 0.5 - Math.random()),
      chosen: null,
      winner: null
    }
  ];

  state.game.scores = { loyal: 0, infiltrators: 0 };
  state.game.currentRoundIdx = 0;
  state.game.passCurrentPlayerIdx = 0;
  state.game.active = true;

  // Avvia il Pass & Play iniziale
  renderPassScreen();
  showView('view-pass');
}

// Render Schermata Pass & Play con Ruolo in Grande e Frase Immediata
function renderPassScreen() {
  const currentIdx = state.game.passCurrentPlayerIdx;
  const total = state.players.length;
  const playerName = state.players[currentIdx];
  const roleInfo = state.game.roles[playerName];

  const passTargetName = document.getElementById('pass-target-name');
  const coverAgentTarget = document.getElementById('cover-agent-target');
  const passProgress = document.getElementById('pass-progress-indicator');
  const cardHidden = document.getElementById('pass-card-hidden');
  const cardRevealed = document.getElementById('pass-card-revealed');
  const nextBtn = document.getElementById('btn-pass-confirm');

  passTargetName.textContent = playerName;
  if (coverAgentTarget) coverAgentTarget.textContent = playerName;
  passProgress.textContent = `AGENTE ${currentIdx + 1} DI ${total}`;

  // Resetta lo stato della carta (coperta)
  cardHidden.classList.remove('hidden');
  cardRevealed.classList.add('hidden');
  nextBtn.classList.add('hidden');

  // Popola la carta rivelata
  const roleBadge = document.getElementById('revealed-role-badge');
  const roleIcon = document.getElementById('revealed-role-icon');
  const roleTitle = document.getElementById('revealed-role-title');
  const rolePunchline = document.getElementById('revealed-role-punchline');
  const secretBox = document.getElementById('revealed-secret-box');

  if (roleInfo.role === 'archivist') {
    roleBadge.className = 'role-badge-tag loyal-archivist';
    roleBadge.textContent = '🛡️ SQUADRA LEALE • RUOLO SPECIALE';
    roleIcon.textContent = '🔑';
    roleTitle.textContent = "L'ARCHIVISTA";
    
    // Frase chiave immediata
    rolePunchline.innerHTML = `
      <div class="punchline-main">"Conosci le 3 coordinate segrete. Guida la squadra senza farti scoprire dagli Infiltrati!"</div>
      <div class="punchline-sub">I tuoi compagni non sanno chi sei né cosa votare. Dai un indizio furbo a ogni round!</div>
    `;

    secretBox.innerHTML = `
      <div class="secret-box-header">🔑 LE 3 COORDINATE DELLA TRASMISSIONE:</div>
      <div class="secret-item"><strong>🌍 1. Luogo:</strong> ${state.game.secretCombination.luogo}</div>
      <div class="secret-item"><strong>⏳ 2. Epoca:</strong> ${state.game.secretCombination.epoca}</div>
      <div class="secret-item"><strong>💎 3. Oggetto:</strong> ${state.game.secretCombination.oggetto}</div>
      <div class="secret-warning">⚠️ Memorizzale! Se a fine partita gli Infiltrati indovinano che sei tu l'Archivista, vincono loro!</div>
    `;
  } else if (roleInfo.role === 'infiltrator') {
    roleBadge.className = 'role-badge-tag infiltrator-tag';
    roleBadge.textContent = '🎭 SQUADRA INFILTRATI';
    roleIcon.textContent = '🎭';
    roleTitle.textContent = "L'INFILTRATO";
    
    const otherInfiltrators = state.game.infiltrators.filter(p => p !== playerName);
    const alliesList = otherInfiltrators.length > 0 
      ? `I tuoi complici infiltrati sono: <span class="highlight-ally">${otherInfiltrators.join(', ')}</span>.`
      : `Sei l'unico infiltrato in questa missione.`;

    // Frase chiave immediata
    rolePunchline.innerHTML = `
      <div class="punchline-main">"Non conosci le coordinate. Sabota le votazioni e scopri chi è l'Archivista!"</div>
      <div class="punchline-sub">${alliesList}</div>
    `;

    secretBox.innerHTML = `
      <div class="secret-box-header">🎯 OBIETTIVI TATTICI DI SPIONAGGIO:</div>
      <div class="secret-item">1. <strong>Fai Sponda:</strong> Sostieni le parole dei tuoi complici per spingere il gruppo su opzioni false.</div>
      <div class="secret-item">2. <strong>Caccia all'Archivista:</strong> Ascolta bene chi guida la squadra. Alla fine potrete assassinarlo per rubare la vittoria!</div>
    `;
  } else {
    // Agente Leale standard
    roleBadge.className = 'role-badge-tag loyal-tag';
    roleBadge.textContent = '🛡️ SQUADRA LEALE';
    roleIcon.textContent = '🛡️';
    roleTitle.textContent = "AGENTE LEALE";

    // Frase chiave immediata
    rolePunchline.innerHTML = `
      <div class="punchline-main">"Non conosci le coordinate né i compagni. Trova l'Archivista e fidati dei suoi indizi!"</div>
      <div class="punchline-sub">Fai parte della maggioranza. Non farti depistare dalle trappole degli Infiltrati!</div>
    `;

    secretBox.innerHTML = `
      <div class="secret-box-header">🎯 STRATEGIA DELLA SQUADRA:</div>
      <div class="secret-item">1. Ascolta la parola indizio detta da ciascun agente.</div>
      <div class="secret-item">2. Intuisci chi al tavolo sta agendo da vero Archivista e vota con lui.</div>
      <div class="secret-item">3. Se capisci l'indizio, ripeti concetti simili per fare scudo all'Archivista!</div>
    `;
  }
}

// Gestione Rivelazione Ruolo
function setupPassEvents() {
  const cardHidden = document.getElementById('pass-card-hidden');
  const cardRevealed = document.getElementById('pass-card-revealed');
  const revealBtn = document.getElementById('btn-reveal-role');
  const hideBtn = document.getElementById('btn-hide-role');
  const confirmBtn = document.getElementById('btn-pass-confirm');

  revealBtn.addEventListener('click', () => {
    soundFX.reveal();
    cardHidden.classList.add('hidden');
    cardRevealed.classList.remove('hidden');
    confirmBtn.classList.remove('hidden');
  });

  hideBtn.addEventListener('click', () => {
    soundFX.tap();
    cardRevealed.classList.add('hidden');
    cardHidden.classList.remove('hidden');
  });

  confirmBtn.addEventListener('click', () => {
    soundFX.tap();
    state.game.passCurrentPlayerIdx++;
    if (state.game.passCurrentPlayerIdx < state.players.length) {
      renderPassScreen();
    } else {
      // Tutti hanno memorizzato il ruolo -> Avvia Round 1
      startRound(0);
    }
  });
}

// Avvio di un Round
function startRound(roundIdx) {
  state.game.currentRoundIdx = roundIdx;
  const round = state.game.rounds[roundIdx];

  // Configura interfaccia round
  document.getElementById('current-round-number').textContent = `ROUND ${roundIdx + 1} / 3`;
  document.getElementById('current-round-category').textContent = `${round.icon} ${round.categoryName}`;
  updateScoreBoard();

  // Render Ordine di Parola
  const speakerContainer = document.getElementById('speaker-order-list');
  speakerContainer.innerHTML = '';
  round.speakerOrder.forEach((pName, idx) => {
    const chip = document.createElement('div');
    chip.className = 'speaker-chip';
    chip.innerHTML = `
      <span class="speaker-num">${idx + 1}</span>
      <span class="speaker-name">${escapeHtml(pName)}</span>
    `;
    speakerContainer.appendChild(chip);
  });

  // Render Griglia Opzioni
  const gridContainer = document.getElementById('options-grid');
  gridContainer.innerHTML = '';
  round.options.forEach((optText) => {
    const card = document.createElement('button');
    card.className = 'option-card';
    card.innerHTML = `
      <div class="opt-card-icon">${round.icon}</div>
      <div class="opt-card-text">${escapeHtml(optText)}</div>
    `;
    card.addEventListener('click', () => {
      soundFX.tap();
      openConfirmModal(optText, round);
    });
    gridContainer.appendChild(card);
  });

  // Reset e Avvio Timer
  resetTimer();
  showView('view-round');
}

// Aggiorna Tabellone Punteggio in alto
function updateScoreBoard() {
  document.getElementById('score-loyal').textContent = state.game.scores.loyal;
  document.getElementById('score-infiltrators').textContent = state.game.scores.infiltrators;
}

// Gestione Timer
function resetTimer() {
  clearInterval(state.game.timerInterval);
  state.game.timerRunning = false;
  state.game.timerSeconds = state.settings.timerDuration;
  updateTimerDisplay();

  const playBtn = document.getElementById('btn-timer-toggle');
  if (playBtn) playBtn.innerHTML = '▶ Avvia';
}

function updateTimerDisplay() {
  const display = document.getElementById('timer-time');
  const bar = document.getElementById('timer-progress-bar');
  const sec = state.game.timerSeconds;
  const min = Math.floor(sec / 60);
  const remSec = sec % 60;
  display.textContent = `${min}:${remSec < 10 ? '0' : ''}${remSec}`;

  const pct = (sec / state.settings.timerDuration) * 100;
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;

  if (sec <= 10 && sec > 0) {
    display.classList.add('urgent');
  } else {
    display.classList.remove('urgent');
  }
}

function toggleTimer() {
  const playBtn = document.getElementById('btn-timer-toggle');
  if (state.game.timerRunning) {
    clearInterval(state.game.timerInterval);
    state.game.timerRunning = false;
    if (playBtn) playBtn.innerHTML = '▶ Riprendi';
  } else {
    if (state.game.timerSeconds <= 0) {
      state.game.timerSeconds = state.settings.timerDuration;
    }
    state.game.timerRunning = true;
    if (playBtn) playBtn.innerHTML = '⏸ Pausa';
    soundFX.tap();

    state.game.timerInterval = setInterval(() => {
      state.game.timerSeconds--;
      updateTimerDisplay();

      if (state.game.timerSeconds <= 10 && state.game.timerSeconds > 0) {
        soundFX.tickUrgent();
      } else if (state.game.timerSeconds > 10) {
        soundFX.tick();
      }

      if (state.game.timerSeconds <= 0) {
        clearInterval(state.game.timerInterval);
        state.game.timerRunning = false;
        if (playBtn) playBtn.innerHTML = '▶ Riavvia';
        soundFX.timeUp();
        showToast("Tempo di discussione scaduto! È ora di selezionare la coordinata.", "warning");
      }
    }, 1000);
  }
}

// Modal di Conferma Scelta Carta
function openConfirmModal(chosenOption, round) {
  const modal = document.getElementById('modal-choice-confirm');
  const modalText = document.getElementById('modal-choice-name');
  modalText.textContent = chosenOption;

  const btnConfirm = document.getElementById('btn-confirm-selection');
  const btnCancel = document.getElementById('btn-cancel-selection');

  modal.classList.add('active');

  const onConfirm = () => {
    soundFX.tap();
    modal.classList.remove('active');
    btnConfirm.removeEventListener('click', onConfirm);
    btnCancel.removeEventListener('click', onCancel);
    resolveRoundChoice(chosenOption, round);
  };

  const onCancel = () => {
    soundFX.tap();
    modal.classList.remove('active');
    btnConfirm.removeEventListener('click', onConfirm);
    btnCancel.removeEventListener('click', onCancel);
  };

  btnConfirm.addEventListener('click', onConfirm);
  btnCancel.addEventListener('click', onCancel);
}

// Risoluzione Scelta Round
function resolveRoundChoice(chosenOption, round) {
  clearInterval(state.game.timerInterval);
  round.chosen = chosenOption;
  const isCorrect = (chosenOption === round.target);

  if (isCorrect) {
    round.winner = 'loyal';
    state.game.scores.loyal++;
    soundFX.success();
  } else {
    round.winner = 'infiltrator';
    state.game.scores.infiltrators++;
    soundFX.fail();
  }

  // Render Schermata Risultato Round
  const resCard = document.getElementById('round-result-card');
  const resTitle = document.getElementById('round-result-title');
  const resChosen = document.getElementById('round-result-chosen');
  const resTarget = document.getElementById('round-result-target');
  const resScoreDiff = document.getElementById('round-result-point-badge');
  const nextBtn = document.getElementById('btn-next-round-step');

  resChosen.textContent = chosenOption;

  if (isCorrect) {
    resCard.className = 'result-card success';
    resTitle.textContent = '🎉 TRASMISSIONE CONFERMATA!';
    resScoreDiff.textContent = '+1 Punto alla Squadra Leale';
    resScoreDiff.className = 'point-badge loyal';
    resTarget.innerHTML = `La coordinata segreta era esattamente <strong>${round.target}</strong>. Ottima decodifica!`;
  } else {
    resCard.className = 'result-card fail';
    resTitle.textContent = '🚨 MISSIONE SABOTATA!';
    resScoreDiff.textContent = '+1 Punto alla Squadra Infiltrati';
    resScoreDiff.className = 'point-badge infiltrator';
    resTarget.innerHTML = `La coordinata corretta era: <strong>${round.target}</strong>.<br>Gli Infiltrati sono riusciti a depistare la trasmissione!`;
  }

  const isLastRound = (state.game.currentRoundIdx === 2);
  nextBtn.textContent = isLastRound ? "Procedi al Protocollo Finale 🏁" : `Passa al Round ${state.game.currentRoundIdx + 2} ➔`;

  nextBtn.onclick = () => {
    soundFX.tap();
    if (isLastRound) {
      handleGameConclusion();
    } else {
      startRound(state.game.currentRoundIdx + 1);
    }
  };

  showView('view-round-result');
}

// Conclusione Partita / Fase Assassinio
function handleGameConclusion() {
  const loyalScore = state.game.scores.loyal;
  const infiltratorScore = state.game.scores.infiltrators;

  if (infiltratorScore >= 2) {
    // Vittoria Infiltrati per punteggio
    renderGameOverScreen({
      winnerTeam: 'infiltrator',
      reason: 'Sabotaggio Strategico (Gli Infiltrati hanno ottenuto la maggioranza dei punti nei 3 round!)'
    });
  } else {
    // I Leali hanno vinto almeno 2 round su 3! Si attiva la fase "Attentato all'Archivista"
    renderAssassinationScreen();
  }
}

// Render Schermata Fase Assassinio
function renderAssassinationScreen() {
  const container = document.getElementById('assassination-player-list');
  container.innerHTML = '';

  // Gli Infiltrati vedono tutti i giocatori candidati
  const candidatePlayers = state.players.filter(p => !state.game.infiltrators.includes(p));

  candidatePlayers.forEach(pName => {
    const btn = document.createElement('button');
    btn.className = 'target-player-btn';
    btn.innerHTML = `
      <div class="target-icon">🎯</div>
      <div class="target-name">${escapeHtml(pName)}</div>
    `;
    btn.addEventListener('click', () => {
      soundFX.tap();
      confirmAssassinationTarget(pName);
    });
    container.appendChild(btn);
  });

  showView('view-assassination');
}

// Conferma Bersaglio Assassinio
function confirmAssassinationTarget(targetName) {
  const isArchivist = (targetName === state.game.archivist);

  if (isArchivist) {
    soundFX.fail();
    renderGameOverScreen({
      winnerTeam: 'infiltrator',
      reason: `Eliminazione dell'Archivista! Gli Infiltrati hanno individuato ed eliminato ${targetName}!`
    });
  } else {
    soundFX.victory();
    renderGameOverScreen({
      winnerTeam: 'loyal',
      reason: `Trionfo Assoluto dei Leali! Gli Infiltrati hanno fallito l'attentato incolpando ${targetName} (il vero Archivista era ${state.game.archivist})!`
    });
  }
}

// Render Schermata Finale Game Over
function renderGameOverScreen({ winnerTeam, reason }) {
  const title = document.getElementById('gameover-winner-title');
  const banner = document.getElementById('gameover-banner');
  const reasonText = document.getElementById('gameover-reason');
  const recapRoles = document.getElementById('gameover-roles-recap');
  const recapCoords = document.getElementById('gameover-coords-recap');

  if (winnerTeam === 'loyal') {
    soundFX.victory();
    banner.className = 'winner-banner loyal';
    title.textContent = '🛡️ TRIONFO DELLA SQUADRA LEALE!';
  } else {
    banner.className = 'winner-banner infiltrator';
    title.textContent = '🎭 VITTORIA DELLA SQUADRA INFILTRATI!';
  }

  reasonText.textContent = reason;

  // Recap Coordinate
  recapCoords.innerHTML = `
    <div class="recap-coord-item"><strong>🌍 Luogo Segreto:</strong> ${state.game.secretCombination.luogo}</div>
    <div class="recap-coord-item"><strong>⏳ Epoca Segreta:</strong> ${state.game.secretCombination.epoca}</div>
    <div class="recap-coord-item"><strong>💎 Oggetto Segreto:</strong> ${state.game.secretCombination.oggetto}</div>
  `;

  // Recap Ruoli
  recapRoles.innerHTML = '';
  state.players.forEach(pName => {
    const role = state.game.roles[pName];
    const item = document.createElement('div');
    item.className = `role-recap-chip ${role.team}`;
    let icon = '🛡️';
    if (role.role === 'archivist') icon = '🔑';
    if (role.role === 'infiltrator') icon = '🎭';

    item.innerHTML = `
      <span class="role-recap-icon">${icon}</span>
      <span class="role-recap-name">${escapeHtml(pName)}</span>
      <span class="role-recap-tag">${role.label}</span>
    `;
    recapRoles.appendChild(item);
  });

  showView('view-game-over');
}

// Gestione Form Aggiungi Giocatore
function setupPlayerForm() {
  const form = document.getElementById('form-add-player');
  const input = document.getElementById('input-player-name');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return;
    if (state.players.some(p => p.toLowerCase() === name.toLowerCase())) {
      showToast("Questo agente è già in missione!", "warning");
      return;
    }
    if (state.players.length >= 16) {
      showToast("Massimo 16 agenti supportati!", "warning");
      return;
    }
    soundFX.tap();
    state.players.push(name);
    input.value = '';
    savePlayers();
  });
}

// Gestione Modali e Impostazioni
function setupModalsAndSettings() {
  // Modal Regole
  const rulesModal = document.getElementById('modal-rules');
  const btnOpenRules = document.querySelectorAll('.btn-open-rules');
  const btnCloseRules = document.querySelectorAll('.btn-close-rules');

  btnOpenRules.forEach(btn => {
    btn.addEventListener('click', () => {
      soundFX.tap();
      rulesModal.classList.add('active');
    });
  });

  btnCloseRules.forEach(btn => {
    btn.addEventListener('click', () => {
      soundFX.tap();
      rulesModal.classList.remove('active');
    });
  });

  // Modal Setup / Impostazioni Griglia e Timer
  const selectOptCount = document.getElementById('select-option-count');
  const selectTimerDur = document.getElementById('select-timer-duration');
  const toggleSound = document.getElementById('toggle-sound-switch');

  if (selectOptCount) {
    selectOptCount.value = state.settings.optionCount.toString();
    selectOptCount.addEventListener('change', (e) => {
      state.settings.optionCount = parseInt(e.target.value, 10);
      localStorage.setItem('satellite_opt_count', e.target.value);
    });
  }

  if (selectTimerDur) {
    selectTimerDur.value = state.settings.timerDuration.toString();
    selectTimerDur.addEventListener('change', (e) => {
      state.settings.timerDuration = parseInt(e.target.value, 10);
      localStorage.setItem('satellite_timer_dur', e.target.value);
    });
  }

  if (toggleSound) {
    toggleSound.checked = state.settings.soundEnabled;
    toggleSound.addEventListener('change', (e) => {
      state.settings.soundEnabled = e.target.checked;
      soundFX.enabled = e.target.checked;
      localStorage.setItem('satellite_sound', e.target.checked);
    });
  }

  // Timer controls
  const timerToggleBtn = document.getElementById('btn-timer-toggle');
  const timerResetBtn = document.getElementById('btn-timer-reset');
  const timerAdd30Btn = document.getElementById('btn-timer-add30');

  if (timerToggleBtn) timerToggleBtn.addEventListener('click', toggleTimer);
  if (timerResetBtn) timerResetBtn.addEventListener('click', () => {
    soundFX.tap();
    resetTimer();
  });
  if (timerAdd30Btn) timerAdd30Btn.addEventListener('click', () => {
    soundFX.tap();
    state.game.timerSeconds += 30;
    updateTimerDisplay();
  });

  // Bottoni Schermata Finale
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnBackToSetup = document.getElementById('btn-back-to-setup');

  if (btnPlayAgain) {
    btnPlayAgain.addEventListener('click', () => {
      startNewGame();
    });
  }

  if (btnBackToSetup) {
    btnBackToSetup.addEventListener('click', () => {
      soundFX.tap();
      showView('view-setup');
    });
  }

  // Bottone Inizia Partita
  const btnStart = document.getElementById('btn-start-game');
  if (btnStart) btnStart.addEventListener('click', startNewGame);
}

// Utility Toast Feedback
function showToast(msg, type = 'info') {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

// Utility Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// PWA Service Worker Registration
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(err => {
        console.warn('SW registration failed:', err);
      });
    });
  }
}

// Inizializzazione al caricamento della pagina
document.addEventListener('DOMContentLoaded', () => {
  renderPlayerList();
  renderRoleDistribution();
  setupPlayerForm();
  setupPassEvents();
  setupModalsAndSettings();
  registerServiceWorker();
});
