import { GAME_DATABASE, getRandomElements } from './database.js';
import { soundFX } from './audio.js';

// Stato globale dell'applicazione
const state = {
  playerCount: parseInt(localStorage.getItem('satellite_player_count') || '6', 10),
  storedNames: [], // Solo in memoria: azzerati alla chiusura dell'app, mantenuti con "Gioca ancora"
  settings: {
    revealMode: localStorage.getItem('satellite_feedback_mode') || 'okko', // 'none' | 'okko' | 'answer'
    optionCount: parseInt(localStorage.getItem('satellite_opt_count') || '8', 10),
    timerDuration: parseInt(localStorage.getItem('satellite_clue_timer') || '120', 10),
    loyalKnowsArchivist: localStorage.getItem('satellite_loyal_knows_archivist') !== 'false',
    soundEnabled: localStorage.getItem('satellite_sound') !== 'false'
  },
  tableMode: false,
  game: {
    active: false,
    players: [],
    roles: {}, // { playerName: { role: 'archivist'|'loyalist'|'infiltrator', team: 'loyal'|'infiltrator', label: string } }
    infiltrators: [],
    archivist: '',
    secretCombination: {
      luogo: '',
      epoca: '',
      oggetto: ''
    },
    rounds: [], // [{ id, categoryName, target, options, speakerOrder, chosen, winner }]
    currentRoundIdx: 0,
    currentSpeakerIdx: 0,
    scores: { loyal: 0, infiltrators: 0 },
    passCurrentPlayerIdx: 0,
    timerInterval: null,
    timerSeconds: 60,
    timerRunning: false,
    assassinationOutcome: null // { success: boolean, target: string }
  }
};

soundFX.enabled = state.settings.soundEnabled;

// Calcolo consigliato dei ruoli
function getRecommendedRoles(count) {
  let infiltrators = 1;
  if (count >= 6 && count <= 8) {
    infiltrators = 2;
  } else if (count >= 9) {
    infiltrators = 3;
  }
  const archivist = 1;
  const loyalists = Math.max(0, count - infiltrators - archivist);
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

// Render Campi Nomi Giocatori in base al numero selezionato
function renderPlayerInputFields() {
  const grid = document.getElementById('player-fields-grid');
  const countSelect = document.getElementById('select-player-count');
  if (!grid || !countSelect) return;

  const count = parseInt(countSelect.value, 10);
  state.playerCount = count;
  localStorage.setItem('satellite_player_count', count.toString());

  grid.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const savedName = state.storedNames[i] || '';
    const fieldWrapper = document.createElement('div');
    fieldWrapper.className = 'player-field-cell';
    fieldWrapper.innerHTML = `
      <div class="field-label-row">
        <span class="field-num">AGENTE #${i + 1}</span>
      </div>
      <input type="text" class="player-name-input" data-index="${i}" 
             placeholder="Nome Agente ${i + 1}" 
             value="${escapeHtml(savedName)}" 
             maxlength="16" autocomplete="off" autocorrect="off">
    `;
    grid.appendChild(fieldWrapper);
  }

  // Listener per salvare i nomi digitati
  grid.querySelectorAll('.player-name-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.index, 10);
      state.storedNames[idx] = e.target.value.trim();
    });
  });

  renderRoleDistribution();
}

// Render anteprima distribuzione ruoli
function renderRoleDistribution() {
  const container = document.getElementById('role-distribution-preview');
  if (!container) return;
  const count = state.playerCount;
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

// Recupera la lista pulita dei giocatori attuali
function getActivePlayerList() {
  const inputs = document.querySelectorAll('.player-name-input');
  const list = [];
  inputs.forEach((inp, idx) => {
    const val = inp.value.trim();
    list.push(val || `Agente ${idx + 1}`);
  });
  return list;
}

// Inizializza Nuova Partita
function startNewGame() {
  const players = getActivePlayerList();
  
  // Validazione nomi duplicati
  const lowerNames = players.map(n => n.toLowerCase());
  const hasDuplicates = lowerNames.some((item, index) => lowerNames.indexOf(item) !== index);
  if (hasDuplicates) {
    showToast("Ogni agente deve avere un nome univoco!", "warning");
    return;
  }

  soundFX.tap();
  state.game.players = players;

  // Assegnazione ruoli casuali
  const shuffledPlayers = [...players].sort(() => 0.5 - Math.random());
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
      speakerOrder: [...players].sort(() => 0.5 - Math.random()),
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
      speakerOrder: [...players].sort(() => 0.5 - Math.random()),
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
      speakerOrder: [...players].sort(() => 0.5 - Math.random()),
      chosen: null,
      winner: null
    }
  ];

  state.game.scores = { loyal: 0, infiltrators: 0 };
  state.game.currentRoundIdx = 0;
  state.game.passCurrentPlayerIdx = 0;
  state.game.assassinationOutcome = null;
  state.game.active = true;

  // Avvia il Pass & Play iniziale
  renderPassScreen();
  showView('view-pass');
}

// Render Schermata Pass & Play con Ruolo in Grande e Frase Immediata
function renderPassScreen() {
  const currentIdx = state.game.passCurrentPlayerIdx;
  const total = state.game.players.length;
  const playerName = state.game.players[currentIdx];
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

  // Popola la carta rivelata (Dati essenziali + Guida opzionale)
  const roleBadge = document.getElementById('revealed-role-badge');
  const roleIcon = document.getElementById('revealed-role-icon');
  const roleTitle = document.getElementById('revealed-role-title');
  const secretBox = document.getElementById('revealed-secret-box');
  const missionDrawer = document.getElementById('mission-help-drawer');

  // Chiudi il cassetto guida di default per ogni nuovo agente
  if (missionDrawer) missionDrawer.classList.add('hidden');

  if (roleInfo.role === 'archivist') {
    roleBadge.className = 'role-badge-tag loyal-archivist';
    roleBadge.textContent = '🛡️ SQUADRA LEALE';
    roleIcon.textContent = '🔑';
    roleTitle.textContent = "L'ARCHIVISTA";

    secretBox.innerHTML = `
      <div class="vital-info-box archivist-theme">
        <div class="vital-box-label">LE TUE 3 COORDINATE SEGRETE:</div>
        <div class="coordinates-list">
          <div class="coord-row">
            <span class="coord-cat">LUOGO:</span>
            <span class="coord-val">${escapeHtml(state.game.secretCombination.luogo.toUpperCase())}</span>
          </div>
          <div class="coord-row">
            <span class="coord-cat">EPOCA:</span>
            <span class="coord-val">${escapeHtml(state.game.secretCombination.epoca.toUpperCase())}</span>
          </div>
          <div class="coord-row">
            <span class="coord-cat">OGGETTO:</span>
            <span class="coord-val">${escapeHtml(state.game.secretCombination.oggetto.toUpperCase())}</span>
          </div>
        </div>
      </div>
    `;

    missionDrawer.innerHTML = `
      <div class="mission-bullet">• A ogni round dì <strong>1 sola parola indizio</strong> per far votare la tua coordinata.</div>
      <div class="mission-bullet">• <strong>Non farti scoprire:</strong> a fine partita gli Infiltrati cercheranno di assassinarti!</div>
    `;
  } else if (roleInfo.role === 'infiltrator') {
    roleBadge.className = 'role-badge-tag infiltrator-tag';
    roleBadge.textContent = '🎭 SQUADRA INFILTRATI';
    roleIcon.textContent = '🎭';
    roleTitle.textContent = "L'INFILTRATO";
    
    const otherInfiltrators = state.game.infiltrators.filter(p => p !== playerName);
    const alliesList = otherInfiltrators.length > 0
      ? `Complici al tavolo: <span class="highlight-ally">${otherInfiltrators.join(', ')}</span>`
      : `Sei l'unico infiltrato`;

    secretBox.innerHTML = `
      <div class="vital-info-box infiltrator-theme">
        <div class="vital-box-label">SABOTATORE SEGRETO:</div>
        <div class="vital-highlight">${alliesList}</div>
        <div class="vital-sub">Non conosci le coordinate segrete.</div>
      </div>
    `;

    missionDrawer.innerHTML = `
      <div class="mission-bullet">• <strong>Sabota le votazioni:</strong> svia il gruppo verso opzioni errate.</div>
      <div class="mission-bullet">• <strong>Caccia all'Archivista:</strong> individua chi conosce le coordinate per assassinarlo alla fine!</div>
    `;
  } else {
    // Agente Leale
    roleBadge.className = 'role-badge-tag loyal-tag';
    roleBadge.textContent = '🛡️ SQUADRA LEALE';
    roleIcon.textContent = '🛡️';
    roleTitle.textContent = "AGENTE LEALE";

    if (state.settings.loyalKnowsArchivist) {
      secretBox.innerHTML = `
        <div class="vital-info-box loyal-theme">
          <div class="vital-box-label">L'ARCHIVISTA È:</div>
          <div class="vital-highlight">${escapeHtml(state.game.archivist)}</div>
          <div class="vital-sub">Non conosci le coordinate. Segui i suoi indizi, ma senza farlo scoprire!</div>
        </div>
      `;

      missionDrawer.innerHTML = `
        <div class="mission-bullet">• Ascolta gli indizi di tutti e fidati dell'Archivista.</div>
        <div class="mission-bullet">• Non seguirlo in modo troppo evidente: gli Infiltrati lo cercano per assassinarlo!</div>
      `;
    } else {
      secretBox.innerHTML = `
        <div class="vital-info-box loyal-theme">
          <div class="vital-box-label">AGENTE SUL CAMPO:</div>
          <div class="vital-highlight">Non conosci le coordinate.</div>
          <div class="vital-sub">Trova l'Archivista dai suoi indizi e vota con lui!</div>
        </div>
      `;

      missionDrawer.innerHTML = `
        <div class="mission-bullet">• Ascolta gli indizi di tutti a turno.</div>
        <div class="mission-bullet">• Individua chi al tavolo è l'Archivista e vota la sua stessa coordinata.</div>
      `;
    }
  }
}

// Gestione Rivelazione Ruolo
function setupPassEvents() {
  const cardHidden = document.getElementById('pass-card-hidden');
  const cardRevealed = document.getElementById('pass-card-revealed');
  const revealBtn = document.getElementById('btn-reveal-role');
  const hideBtn = document.getElementById('btn-hide-role');
  const confirmBtn = document.getElementById('btn-pass-confirm');
  const btnMissionHelp = document.getElementById('btn-toggle-mission-help');
  const missionDrawer = document.getElementById('mission-help-drawer');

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

  if (btnMissionHelp && missionDrawer) {
    btnMissionHelp.addEventListener('click', () => {
      soundFX.tap();
      missionDrawer.classList.toggle('hidden');
    });
  }

  confirmBtn.addEventListener('click', () => {
    soundFX.tap();
    state.game.passCurrentPlayerIdx++;
    if (state.game.passCurrentPlayerIdx < state.game.players.length) {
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
  state.game.currentSpeakerIdx = 0;
  const round = state.game.rounds[roundIdx];

  // Configura interfaccia round
  document.getElementById('current-round-number').textContent = `ROUND ${roundIdx + 1} / 3`;
  document.getElementById('current-round-category').textContent = `${round.icon} ${round.categoryName}`;
  document.getElementById('transmission-status-header').textContent = `📡 TRASMISSIONE ${roundIdx + 1}/3`;

  // Render Ordine di Parola
  const speakerContainer = document.getElementById('speaker-order-list');
  speakerContainer.innerHTML = '';
  round.speakerOrder.forEach((pName, idx) => {
    const chip = document.createElement('div');
    chip.className = 'speaker-chip';
    chip.innerHTML = `
      <span class="speaker-num">#${idx + 1}</span>
      <span class="speaker-name">${escapeHtml(pName)}</span>
    `;
    speakerContainer.appendChild(chip);
  });

  // Render Griglia Opzioni (Senza emoji, Maiuscolo, Font Tattico)
  const gridContainer = document.getElementById('options-grid');
  gridContainer.innerHTML = '';
  round.options.forEach((optText) => {
    const card = document.createElement('button');
    card.type = 'button';
    let cardClass = 'option-card';
    if (optText.length > 50) {
      cardClass += ' text-ultra-compact';
    } else if (optText.length > 32) {
      cardClass += ' text-compact';
    }
    card.className = cardClass;
    card.innerHTML = `
      <div class="opt-card-text">${escapeHtml(optText.toUpperCase())}</div>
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

// Segnalino del turno di parola: evidenzia chi parla, o avvisa che il tempo è scaduto
function updateSpeakerTurn() {
  const round = state.game.rounds[state.game.currentRoundIdx];
  const text = document.getElementById('current-speaker-text');
  const nextBtn = document.getElementById('btn-next-speaker');
  if (!round || !text) return;

  const timeUp = state.game.timerSeconds <= 0;
  const idx = state.game.currentSpeakerIdx % round.speakerOrder.length;

  document.querySelectorAll('#speaker-order-list .speaker-chip').forEach((chip, i) => {
    chip.classList.toggle('active', !timeUp && i === idx);
  });

  text.textContent = timeUp
    ? '⏱️ Tempo scaduto: discutete e scegliete!'
    : `🎙️ Tocca a: ${round.speakerOrder[idx]}`;
  if (nextBtn) nextBtn.disabled = timeUp;
}

// Gestione Timer
function resetTimer() {
  clearInterval(state.game.timerInterval);
  state.game.timerRunning = false;
  state.game.timerSeconds = state.settings.timerDuration;
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const display = document.getElementById('timer-time');
  const tbDisplay = document.getElementById('table-board-timer');
  const bar = document.getElementById('timer-progress-bar');
  const sec = state.game.timerSeconds;
  const min = Math.floor(sec / 60);
  const remSec = sec % 60;
  const formatted = `${min}:${remSec < 10 ? '0' : ''}${remSec}`;

  if (display) display.textContent = formatted;
  if (tbDisplay) tbDisplay.textContent = formatted;

  const pct = (sec / state.settings.timerDuration) * 100;
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;

  if (sec <= 10 && sec > 0) {
    if (display) display.classList.add('urgent');
    if (tbDisplay) tbDisplay.classList.add('urgent');
  } else {
    if (display) display.classList.remove('urgent');
    if (tbDisplay) tbDisplay.classList.remove('urgent');
  }

  const playBtn = document.getElementById('btn-timer-toggle');
  const tbPlayBtn = document.getElementById('btn-tb-timer-toggle');
  const playLabel = state.game.timerRunning ? '⏸' : '▶';

  if (playBtn) {
    if (state.game.timerRunning) {
      playBtn.innerHTML = '⏸ Pausa';
    } else if (state.game.timerSeconds === state.settings.timerDuration) {
      playBtn.innerHTML = '▶ Avvia';
    } else if (state.game.timerSeconds <= 0) {
      playBtn.innerHTML = '▶ Riavvia';
    } else {
      playBtn.innerHTML = '▶ Riprendi';
    }
  }

  if (tbPlayBtn) tbPlayBtn.innerHTML = playLabel;

  updateSpeakerTurn();
}

function toggleTimer() {
  if (state.game.timerRunning) {
    clearInterval(state.game.timerInterval);
    state.game.timerRunning = false;
    updateTimerDisplay();
  } else {
    if (state.game.timerSeconds <= 0) {
      state.game.timerSeconds = state.settings.timerDuration;
    }
    state.game.timerRunning = true;
    updateTimerDisplay();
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
        updateTimerDisplay();
        soundFX.timeUp();
        showToast("Tempo scaduto! Ora discutete e selezionate la coordinata.", "warning");
      }
    }, 1000);
  }
}

// Vista Tavolo a Tutto Schermo (Table Board Modal)
function openTableBoard() {
  const overlay = document.getElementById('table-board-overlay');
  const grid = document.getElementById('table-board-grid');
  const catHeader = document.getElementById('table-board-category');
  if (!overlay || !grid || !state.game.rounds) return;

  const round = state.game.rounds[state.game.currentRoundIdx];
  if (!round) return;

  catHeader.textContent = `${round.icon} ROUND ${state.game.currentRoundIdx + 1}: ${round.categoryName.toUpperCase()}`;
  grid.className = `table-board-grid opts-${round.options.length}`;
  grid.innerHTML = '';

  round.options.forEach((optText) => {
    const card = document.createElement('button');
    card.type = 'button';
    let cardClass = 'tb-card';
    if (optText.length > 50) {
      cardClass += ' text-ultra-compact';
    } else if (optText.length > 32) {
      cardClass += ' text-compact';
    }
    card.className = cardClass;
    card.innerHTML = `
      <div class="tb-card-text">${escapeHtml(optText.toUpperCase())}</div>
    `;
    card.addEventListener('click', () => {
      soundFX.tap();
      closeTableBoard();
      openConfirmModal(optText, round);
    });
    grid.appendChild(card);
  });

  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
  updateTimerDisplay();
}

function closeTableBoard() {
  const overlay = document.getElementById('table-board-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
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
  } else {
    round.winner = 'infiltrator';
    state.game.scores.infiltrators++;
  }

  const feedbackMode = state.settings.revealMode;
  const resCard = document.getElementById('round-result-card');
  const resTitle = document.getElementById('round-result-title');
  const resChosen = document.getElementById('round-result-chosen');
  const resTarget = document.getElementById('round-result-target');
  const resPointBadge = document.getElementById('round-result-point-badge');
  const nextBtn = document.getElementById('btn-next-round-step');

  resChosen.textContent = chosenOption;

  if (feedbackMode === 'none') {
    // NESSUNA INFORMAZIONE: non svela se è giusto o sbagliato per proteggere il bluff!
    soundFX.reveal();
    resCard.className = 'result-card encrypted-card';
    resPointBadge.textContent = '📡 DATO CRITTOGRAFATO NEL SATELLITE';
    resPointBadge.className = 'point-badge encrypted-badge';
    resTitle.textContent = 'SEGNALE INVIATO AL SATELLITE!';
    resTarget.innerHTML = `La coordinata <strong>${escapeHtml(chosenOption)}</strong> è stata crittografata nel segnale.<br>Nessun punto viene rivelato ora per mantenere segreti i bluff. L'esito finale verrà decodificato alla fine!`;
  } else {
    // VERDETTO DEL SATELLITE: OK/KO, con o senza la risposta giusta
    const showAnswer = (feedbackMode === 'answer');
    if (isCorrect) {
      soundFX.success();
      resCard.className = 'result-card success';
      resTitle.textContent = '✅ OK - TRASMISSIONE CONFERMATA!';
      resPointBadge.textContent = '+1 Punto alla Squadra Leale';
      resPointBadge.className = 'point-badge loyal';
      resTarget.innerHTML = showAnswer
        ? `La coordinata segreta era esattamente <strong>${escapeHtml(round.target)}</strong>.`
        : `Il satellite conferma la coordinata <strong>${escapeHtml(chosenOption)}</strong>.`;
    } else {
      soundFX.fail();
      resCard.className = 'result-card fail';
      resTitle.textContent = '❌ KO - MISSIONE SABOTATA!';
      resPointBadge.textContent = '+1 Punto alla Squadra Infiltrati';
      resPointBadge.className = 'point-badge infiltrator';
      resTarget.innerHTML = showAnswer
        ? `La coordinata corretta era: <strong>${escapeHtml(round.target)}</strong>.`
        : `Il satellite respinge la coordinata <strong>${escapeHtml(chosenOption)}</strong>. La risposta giusta resta segreta.`;
    }
  }

  // Con il verdetto attivo la partita finisce appena una squadra arriva a 2 punti
  const { loyal: loyalScore, infiltrators: infiltratorScore } = state.game.scores;
  const hasFeedback = (feedbackMode !== 'none');
  const loyalsReached = hasFeedback && loyalScore >= 2;
  const infiltratorsReached = hasFeedback && infiltratorScore >= 2;
  const isLastRound = (state.game.currentRoundIdx === 2);

  if (loyalsReached || (!hasFeedback && isLastRound)) {
    nextBtn.textContent = "Procedi al Protocollo Finale 🏁";
  } else if (infiltratorsReached) {
    nextBtn.textContent = "Vedi l'Esito Finale 🏁";
  } else {
    nextBtn.textContent = `Passa al Round ${state.game.currentRoundIdx + 2} ➔`;
  }

  nextBtn.onclick = () => {
    soundFX.tap();
    if (loyalsReached || (!hasFeedback && isLastRound)) {
      renderAssassinationScreen();
    } else if (infiltratorsReached) {
      soundFX.fail();
      renderGameOverScreen({
        winnerTeam: 'infiltrator',
        reason: `Vittoria per Sabotaggio! Gli Infiltrati hanno sviato con successo ${infiltratorScore} coordinate su 3!`
      });
    } else {
      startRound(state.game.currentRoundIdx + 1);
    }
  };

  showView('view-round-result');
}

// Render Schermata Fase Assassinio
function renderAssassinationScreen() {
  const container = document.getElementById('assassination-player-list');
  container.innerHTML = '';

  // Gli Infiltrati vedono tutti i candidati
  const candidatePlayers = state.game.players.filter(p => !state.game.infiltrators.includes(p));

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
  state.game.assassinationOutcome = { success: isArchivist, target: targetName };

  if (isArchivist) {
    soundFX.fail();
    renderGameOverScreen({
      winnerTeam: 'infiltrator',
      reason: `Eliminazione dell'Archivista! Gli Infiltrati hanno individuato ${targetName} ed eliminato la fonte!`
    });
  } else {
    // L'attentato è fallito: si decide la vittoria in base alle coordinate decifrate
    const loyalScore = state.game.scores.loyal;
    const infiltratorScore = state.game.scores.infiltrators;

    if (loyalScore >= 2) {
      soundFX.victory();
      renderGameOverScreen({
        winnerTeam: 'loyal',
        reason: `Trionfo Assoluto dei Leali! I Leali hanno decodificato ${loyalScore} su 3 coordinate e l'attentato degli Infiltrati è fallito (incolpando ${targetName})!`
      });
    } else {
      soundFX.fail();
      renderGameOverScreen({
        winnerTeam: 'infiltrator',
        reason: `Vittoria per Sabotaggio! Gli Infiltrati hanno sviato con successo ${infiltratorScore} coordinate su 3!`
      });
    }
  }
}

// Render Schermata Finale Game Over con Decrittazione Dettagliata
function renderGameOverScreen({ winnerTeam, reason }) {
  const title = document.getElementById('gameover-winner-title');
  const banner = document.getElementById('gameover-banner');
  const reasonText = document.getElementById('gameover-reason');
  const breakdownContainer = document.getElementById('gameover-rounds-breakdown');
  const recapRoles = document.getElementById('gameover-roles-recap');

  if (winnerTeam === 'loyal') {
    banner.className = 'winner-banner loyal';
    title.textContent = '🛡️ TRIONFO DELLA SQUADRA LEALE!';
  } else {
    banner.className = 'winner-banner infiltrator';
    title.textContent = '🎭 VITTORIA DELLA SQUADRA INFILTRATI!';
  }

  reasonText.textContent = reason;

  // Breakdown dei 3 round (Decrittazione)
  breakdownContainer.innerHTML = '';
  state.game.rounds.forEach((round, idx) => {
    if (round.chosen === null) return; // round non giocato (fine anticipata)
    const isSuccess = (round.winner === 'loyal');
    const item = document.createElement('div');
    item.className = `breakdown-round-card ${isSuccess ? 'success' : 'fail'}`;
    item.innerHTML = `
      <div class="breakdown-header">
        <span class="breakdown-num">${round.icon} ROUND ${idx + 1}: ${round.categoryName}</span>
        <span class="breakdown-status-badge ${isSuccess ? 'success' : 'fail'}">
          ${isSuccess ? '✅ DECODIFICATO (Punto Leali)' : '🚨 SABOTATO (Punto Infiltrati)'}
        </span>
      </div>
      <div class="breakdown-body">
        <div class="breakdown-row">
          <span class="row-label">Opzione Votata dal Gruppo:</span>
          <span class="row-val chosen">${escapeHtml(round.chosen)}</span>
        </div>
        <div class="breakdown-row">
          <span class="row-label">Coordinata Reale Segreta:</span>
          <span class="row-val target">${escapeHtml(round.target)}</span>
        </div>
      </div>
    `;
    breakdownContainer.appendChild(item);
  });

  // Recap Ruoli Giocatori con layout sicuro anti-overflow
  recapRoles.innerHTML = '';
  state.game.players.forEach(pName => {
    const role = state.game.roles[pName];
    const item = document.createElement('div');
    item.className = `role-recap-chip ${role.team}`;
    let icon = '🛡️';
    let tagClass = 'tag-loyal';
    if (role.role === 'archivist') {
      icon = '🔑';
      tagClass = 'tag-archivist';
    } else if (role.role === 'infiltrator') {
      icon = '🎭';
      tagClass = 'tag-infiltrator';
    }

    item.innerHTML = `
      <div class="role-recap-info">
        <span class="role-recap-icon">${icon}</span>
        <span class="role-recap-name">${escapeHtml(pName)}</span>
      </div>
      <span class="role-recap-tag ${tagClass}">${escapeHtml(role.label)}</span>
    `;
    recapRoles.appendChild(item);
  });

  showView('view-game-over');
}

// Gestione Impostazioni & Modali
function setupModalsAndSettings() {
  const selectPlayerCount = document.getElementById('select-player-count');
  const selectRevealMode = document.getElementById('select-reveal-mode');
  const selectOptCount = document.getElementById('select-option-count');
  const selectTimerDur = document.getElementById('select-timer-duration');
  const toggleSound = document.getElementById('toggle-sound-switch');

  if (selectPlayerCount) {
    selectPlayerCount.value = state.playerCount.toString();
    selectPlayerCount.addEventListener('change', () => {
      soundFX.tap();
      renderPlayerInputFields();
    });
  }

  if (selectRevealMode) {
    selectRevealMode.value = state.settings.revealMode;
    selectRevealMode.addEventListener('change', (e) => {
      state.settings.revealMode = e.target.value;
      localStorage.setItem('satellite_feedback_mode', e.target.value);
    });
  }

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
      localStorage.setItem('satellite_clue_timer', e.target.value);
    });
  }

  const toggleLoyalArchivist = document.getElementById('toggle-loyal-archivist');
  if (toggleLoyalArchivist) {
    toggleLoyalArchivist.checked = state.settings.loyalKnowsArchivist;
    toggleLoyalArchivist.addEventListener('change', (e) => {
      state.settings.loyalKnowsArchivist = e.target.checked;
      localStorage.setItem('satellite_loyal_knows_archivist', e.target.checked);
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
  const nextSpeakerBtn = document.getElementById('btn-next-speaker');

  if (nextSpeakerBtn) nextSpeakerBtn.addEventListener('click', () => {
    soundFX.tap();
    state.game.currentSpeakerIdx++;
    updateSpeakerTurn();
  });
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

  // Fullscreen Table Board Buttons & Controls
  const btnTableMode = document.getElementById('btn-toggle-table-mode');
  const btnCloseTableBoard = document.getElementById('btn-close-table-board');
  const btnTbTimerToggle = document.getElementById('btn-tb-timer-toggle');
  const btnTbTimerAdd30 = document.getElementById('btn-tb-timer-add30');

  if (btnTableMode) {
    btnTableMode.addEventListener('click', () => {
      soundFX.tap();
      openTableBoard();
    });
  }

  if (btnCloseTableBoard) {
    btnCloseTableBoard.addEventListener('click', () => {
      soundFX.tap();
      closeTableBoard();
    });
  }

  if (btnTbTimerToggle) {
    btnTbTimerToggle.addEventListener('click', toggleTimer);
  }

  if (btnTbTimerAdd30) {
    btnTbTimerAdd30.addEventListener('click', () => {
      soundFX.tap();
      state.game.timerSeconds += 30;
      updateTimerDisplay();
    });
  }

  // Modal Regole
  const rulesModal = document.getElementById('modal-rules');
  const btnOpenRules = document.querySelectorAll('.btn-open-rules');
  const btnCloseRules = document.querySelectorAll('.btn-close-rules');

  btnOpenRules.forEach(btn => {
    btn.addEventListener('click', () => {
      soundFX.tap();
      const body = rulesModal.querySelector('.modal-body');
      if (body) body.scrollTop = 0;
      rulesModal.classList.add('active');
    });
  });

  btnCloseRules.forEach(btn => {
    btn.addEventListener('click', () => {
      soundFX.tap();
      rulesModal.classList.remove('active');
    });
  });

  // Modal Guida Installazione
  const modalInstall = document.getElementById('modal-install');
  const btnOpenInstall = document.getElementById('btn-open-install-guide');
  const btnCloseInstall = document.getElementById('btn-close-install');
  const btnCloseInstallConfirm = document.getElementById('btn-close-install-confirm');

  if (btnOpenInstall && modalInstall) {
    btnOpenInstall.addEventListener('click', () => {
      soundFX.tap();
      const body = modalInstall.querySelector('.modal-body');
      if (body) body.scrollTop = 0;
      modalInstall.classList.add('active');
    });
  }

  const closeInstallModal = () => {
    soundFX.tap();
    if (modalInstall) modalInstall.classList.remove('active');
  };

  if (btnCloseInstall) btnCloseInstall.addEventListener('click', closeInstallModal);
  if (btnCloseInstallConfirm) btnCloseInstallConfirm.addEventListener('click', closeInstallModal);

  // Briefing Controls
  const btnOpenBriefing = document.getElementById('btn-open-briefing');
  const btnCloseBriefing = document.getElementById('btn-briefing-close');
  const btnBriefingPlay = document.getElementById('btn-briefing-play');
  const btnBriefingMute = document.getElementById('btn-briefing-mute');
  const btnBriefingPrev = document.getElementById('btn-briefing-prev');
  const btnBriefingNext = document.getElementById('btn-briefing-next');

  if (btnOpenBriefing) {
    btnOpenBriefing.addEventListener('click', () => {
      soundFX.tap();
      openBriefing();
    });
  }

  if (btnCloseBriefing) {
    btnCloseBriefing.addEventListener('click', () => {
      soundFX.tap();
      closeBriefing();
    });
  }

  if (btnBriefingPlay) btnBriefingPlay.addEventListener('click', toggleBriefingPlay);
  if (btnBriefingMute) btnBriefingMute.addEventListener('click', toggleBriefingMute);

  if (btnBriefingPrev) {
    btnBriefingPrev.addEventListener('click', () => {
      soundFX.tap();
      if (briefingState.scene > 1) {
        goToBriefingScene(briefingState.scene - 1);
      }
    });
  }

  if (btnBriefingNext) {
    btnBriefingNext.addEventListener('click', () => {
      soundFX.tap();
      if (briefingState.scene < briefingState.totalScenes) {
        goToBriefingScene(briefingState.scene + 1);
      } else {
        closeBriefing();
      }
    });
  }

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

// ==========================================================================
// CINEMATIC AI VIDEO & AUDIO BRIEFING CONTROLLER
// ==========================================================================
const briefingState = {
  active: false,
  scene: 1,
  totalScenes: 4,
  playing: false,
  muted: false,
  timer: null,
  speechUtterance: null,
  scripts: {
    1: "Attenzione agenti. Un satellite militare sta trasmettendo tre coordinate segrete: un Luogo, un'Epoca e un Oggetto. Ma la nostra frequenza è stata intercettata da spie nemiche.",
    2: "All'inizio del gioco ognuno riceve il proprio ruolo segreto. L'Archivista conosce le tre coordinate. La maggioranza di voi è composta da Agenti Leali, che sanno chi è l'Archivista e devono seguirlo senza farlo scoprire. Ma tra voi ci sono Infiltrati sabotatori che proveranno a depistarvi.",
    3: "Il telefono va al centro del tavolo. Parte il timer: a turno, ogni agente dice ad alta voce una sola parola indizio, e si ricomincia finché il tempo non scade. Poi discutete e votate la coordinata della squadra. Il satellite vi dirà subito se la scelta è giusta o sbagliata!",
    4: "Quando i Leali arrivano a due coordinate giuste, gli Infiltrati hanno un'ultima possibilità: se indovinano chi è l'Archivista e lo assassinano, vincono subito la partita! Se invece sono gli Infiltrati ad arrivare a due, vincono sabotando la missione. Trovate il vostro contatto. Buona fortuna agenti!"
  }
};

// Testi della scena 2 (ruoli) in base all'impostazione "I Leali conoscono l'Archivista"
const BRIEFING_SCENE2 = {
  known: {
    script: briefingState.scripts[2],
    loyalDesc: "Sanno chi è l'Archivista. Lo seguono senza smascherarlo.",
    caption: "L'Archivista conosce le coordinate. I Leali sanno chi è e devono seguirlo senza farlo scoprire. Gli Infiltrati sanno chi sono e tenteranno di depistarvi..."
  },
  hidden: {
    script: "All'inizio del gioco ognuno riceve il proprio ruolo segreto. L'Archivista conosce le tre coordinate. La maggioranza di voi è composta da Agenti Leali ignari, che devono capire chi è l'Archivista dai suoi indizi. Ma tra voi ci sono Infiltrati sabotatori che proveranno a depistarvi.",
    loyalDesc: "Maggioranza ignara. Devono capire chi è l'Archivista.",
    caption: "L'Archivista conosce le coordinate ma nessuno sa chi è. Gli Infiltrati sanno chi sono e tenteranno di depistarvi..."
  }
};

// Voce narrante: preferisce una voce italiana femminile
const MALE_VOICE_NAMES = /\b(male|luca|cosimo|diego|giorgio|lorenzo|marco|paolo|carlo)\b/i;
const FEMALE_VOICE_NAMES = /female|alice|federica|paola|elsa|isabella|silvia|chiara|francesca|google italiano/i;

function pickItalianVoice() {
  const italian = window.speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('it'));
  return italian.find(v => FEMALE_VOICE_NAMES.test(v.name))
    || italian.find(v => !MALE_VOICE_NAMES.test(v.name))
    || italian[0];
}

function openBriefing() {
  const modal = document.getElementById('modal-briefing');
  if (!modal) return;

  const scene2 = BRIEFING_SCENE2[state.settings.loyalKnowsArchivist ? 'known' : 'hidden'];
  briefingState.scripts[2] = scene2.script;
  const loyalDesc = document.getElementById('briefing-loyal-desc');
  const caption2 = document.getElementById('caption-scene-2');
  if (loyalDesc) loyalDesc.textContent = scene2.loyalDesc;
  if (caption2) caption2.textContent = `"${scene2.caption}"`;

  briefingState.active = true;
  briefingState.playing = true;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  goToBriefingScene(1);
}

function closeBriefing() {
  const modal = document.getElementById('modal-briefing');
  briefingState.active = false;
  briefingState.playing = false;
  clearTimeout(briefingState.timer);
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
}

function goToBriefingScene(sceneNum) {
  if (!briefingState.active) return;
  briefingState.scene = sceneNum;
  clearTimeout(briefingState.timer);
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }

  soundFX.briefingTransition();

  // Aggiorna scene attive
  for (let i = 1; i <= briefingState.totalScenes; i++) {
    const sceneEl = document.getElementById(`briefing-scene-${i}`);
    const segEl = document.getElementById(`prog-seg-${i}`);
    if (sceneEl) {
      sceneEl.classList.toggle('active', i === sceneNum);
    }
    if (segEl) {
      segEl.className = `briefing-progress-seg ${i === sceneNum ? 'active' : (i < sceneNum ? 'completed' : '')}`;
    }
  }

  // Aggiorna testo bottone play
  const playBtn = document.getElementById('btn-briefing-play');
  if (playBtn) playBtn.innerHTML = briefingState.playing ? '⏸ Pausa' : '▶ Riprendi';

  // Gestione Voce Narrante AI
  const textToSpeak = briefingState.scripts[sceneNum];
  if (!briefingState.muted && 'speechSynthesis' in window && textToSpeak) {
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'it-IT';
    utterance.rate = 1.0;
    utterance.pitch = 0.92;

    const itVoice = pickItalianVoice();
    if (itVoice) utterance.voice = itVoice;

    utterance.onend = () => {
      if (briefingState.active && briefingState.playing) {
        briefingState.timer = setTimeout(() => {
          if (briefingState.scene < briefingState.totalScenes) {
            goToBriefingScene(briefingState.scene + 1);
          } else {
            closeBriefing();
            showToast("Briefing completato! Sei pronto per la missione.", "success");
          }
        }, 1500);
      }
    };

    utterance.onerror = () => {
      scheduleFallbackTimer();
    };

    briefingState.speechUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  } else {
    scheduleFallbackTimer();
  }
}

function scheduleFallbackTimer() {
  if (briefingState.active && briefingState.playing) {
    briefingState.timer = setTimeout(() => {
      if (briefingState.scene < briefingState.totalScenes) {
        goToBriefingScene(briefingState.scene + 1);
      } else {
        closeBriefing();
      }
    }, 9500);
  }
}

function toggleBriefingPlay() {
  soundFX.tap();
  briefingState.playing = !briefingState.playing;
  const playBtn = document.getElementById('btn-briefing-play');
  if (playBtn) playBtn.innerHTML = briefingState.playing ? '⏸ Pausa' : '▶ Riprendi';

  if (!briefingState.playing) {
    clearTimeout(briefingState.timer);
    if (window.speechSynthesis) window.speechSynthesis.pause();
  } else {
    if (window.speechSynthesis && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    } else {
      goToBriefingScene(briefingState.scene);
    }
  }
}

function toggleBriefingMute() {
  soundFX.tap();
  briefingState.muted = !briefingState.muted;
  const muteBtn = document.getElementById('btn-briefing-mute');
  if (muteBtn) muteBtn.innerHTML = briefingState.muted ? '🔇' : '🔊';
  
  if (briefingState.muted && window.speechSynthesis) {
    window.speechSynthesis.cancel();
    scheduleFallbackTimer();
  } else if (!briefingState.muted) {
    goToBriefingScene(briefingState.scene);
  }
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

// PWA Service Worker Registration con Auto-Update
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              window.location.reload();
            }
          });
        });
      }).catch(err => {
        console.warn('SW registration failed:', err);
      });
    });
  }
}

// Inizializzazione al caricamento della pagina
document.addEventListener('DOMContentLoaded', () => {
  // Alcuni browser caricano le voci di sintesi vocale solo dopo la prima richiesta
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  renderPlayerInputFields();
  setupPassEvents();
  setupModalsAndSettings();
  registerServiceWorker();
});
