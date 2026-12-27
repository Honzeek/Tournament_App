/**
 * ui.js - Render-Funktionen für Spieler, Setup, Brackets, Gruppentabellen & Score-Modals
 */
import { store } from './store.js';
import { TournamentEngine, TournamentTypes } from './tournament.js';
import { SportRules } from './sports.js';

export class UI {
  constructor() {
    this.currentTab = 'home';
    this.activeModalMatch = null;
  }

  init() {
    this.switchTab('home');
    this.bindNavigation();
    this.bindRulesSubTabs();
    this.bindHomeDashboardActions();
    this.bindPlayerActions();
    this.bindTournamentSetup();
    this.bindPlayerSelectionModal();
    this.bindScoreModal();
    this.bindArchiveModal();
    this.renderAll();
  }

  bindNavigation() {
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.switchTab(btn.getAttribute('data-tab'));
      });
    });
  }

  bindRulesSubTabs() {
    const btnSquash = document.getElementById('rules-subtab-squash');
    const btnPadel = document.getElementById('rules-subtab-padel');
    const contentSquash = document.getElementById('rules-content-squash');
    const contentPadel = document.getElementById('rules-content-padel');

    if (btnSquash && btnPadel && contentSquash && contentPadel) {
      btnSquash.addEventListener('click', () => {
        contentSquash.classList.remove('hidden');
        contentPadel.classList.add('hidden');
        btnSquash.className = 'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all bg-sky-500/20 text-sky-400 border border-sky-500/30';
        btnPadel.className = 'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all text-slate-400 hover:text-slate-200 border border-transparent';
      });

      btnPadel.addEventListener('click', () => {
        contentPadel.classList.remove('hidden');
        contentSquash.classList.add('hidden');
        btnPadel.className = 'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all bg-sky-500/20 text-sky-400 border border-sky-500/30';
        btnSquash.className = 'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all text-slate-400 hover:text-slate-200 border border-transparent';
      });
    }
  }

  bindHomeDashboardActions() {
    const headerHomeBtn = document.getElementById('header-home-btn');
    if (headerHomeBtn) {
      headerHomeBtn.addEventListener('click', () => this.switchTab('home'));
    }

    const tTile = document.getElementById('home-tile-tournament');
    if (tTile) {
      tTile.addEventListener('click', () => this.switchTab('tournament'));
    }

    const newTTile = document.getElementById('home-tile-new-tournament');
    if (newTTile) {
      newTTile.addEventListener('click', () => this.switchTab('tournament'));
    }

    const pTile = document.getElementById('home-tile-players');
    if (pTile) {
      pTile.addEventListener('click', () => this.switchTab('players'));
    }

    const aTile = document.getElementById('home-tile-archive');
    if (aTile) {
      aTile.addEventListener('click', () => this.switchTab('archive'));
    }
  }

  switchTab(tabName) {
    this.currentTab = tabName;
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.getElementById(`tab-${tabName}`).classList.remove('hidden');

    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      if (btn.getAttribute('data-tab') === tabName) {
        btn.classList.add('text-sky-400', 'bg-slate-800/60');
        btn.classList.remove('text-slate-400', 'hover:text-slate-200');
      } else {
        btn.classList.remove('text-sky-400', 'bg-slate-800/60');
        btn.classList.add('text-slate-400', 'hover:text-slate-200');
      }
    });

    this.renderAll();
  }

  renderAll() {
    this.renderHomeDashboard();
    this.renderPlayers();
    this.renderTournamentTab();
    this.renderArchiveTab();
  }

  renderHomeDashboard() {
    const playerCountBadge = document.getElementById('home-player-count-badge');
    const archiveCountBadge = document.getElementById('home-archive-count-badge');
    const tourneyStatusBadge = document.getElementById('home-tourney-status-badge');
    const tourneyDesc = document.getElementById('home-tourney-desc');
    const tourneyActionText = document.getElementById('home-tourney-action-text');

    if (playerCountBadge) playerCountBadge.textContent = store.players.length;
    if (archiveCountBadge) archiveCountBadge.textContent = store.archive.length;

    if (tourneyStatusBadge && tourneyDesc) {
      if (store.hasActiveTournament()) {
        const t = store.tournament;
        let typeLabel = 'K.O.-System';
        if (t.type === TournamentTypes.GROUP) typeLabel = 'Gruppenphase';
        else if (t.type === TournamentTypes.GROUP_KO) typeLabel = 'Gruppe + Play-off';
        else if (t.type === TournamentTypes.TEAM_GROUPS) typeLabel = 'Team-Gruppen';

        tourneyStatusBadge.textContent = 'Laufend';
        tourneyStatusBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
        tourneyDesc.textContent = `${t.name} (${typeLabel}, ${store.players.length} Spieler)`;
      } else {
        tourneyStatusBadge.textContent = 'Inaktiv';
        tourneyStatusBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700';
        tourneyDesc.textContent = 'Kein aktives Turnier gestartet.';
      }
      if (tourneyActionText) {
        tourneyActionText.textContent = store.hasActiveTournament() ? 'Zum laufenden Turnier' : 'Turnier starten';
      }
    }
  }

  renderPlayers() {
    const listEl = document.getElementById('player-list');
    const countEl = document.getElementById('player-count');
    if (!listEl) return;

    countEl.textContent = store.players.length;

    if (store.players.length === 0) {
      listEl.innerHTML = `<div class="text-center py-8 text-slate-500 text-sm">Noch keine Spieler hinzugefügt.</div>`;
      return;
    }

    listEl.innerHTML = store.players.map(p => {
      const inTournament = store.isPlayerInActiveTournament(p.id);
      return `
        <div class="flex items-center justify-between bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 shadow-sm">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 font-bold text-sm">
              ${p.level}
            </div>
            <div>
              <h4 class="font-semibold text-slate-200 text-sm">${escapeHtml(p.name)}</h4>
              <p class="text-xs text-slate-400">Level ${p.level} ${inTournament ? '<span class="text-amber-400 ml-1 font-medium">(Im Turnier)</span>' : ''}</p>
            </div>
          </div>
          <button class="delete-player-btn w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors ${inTournament ? 'opacity-40 cursor-not-allowed' : ''}" data-id="${p.id}" title="${inTournament ? 'Spieler ist im Turnier' : 'Löschen'}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.delete-player-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        try {
          store.deletePlayer(id);
          this.renderAll();
        } catch (err) {
          this.showToast(err.message, 'error');
        }
      });
    });
  }

  bindPlayerActions() {
    const form = document.getElementById('add-player-form');
    if (!form) return;

    const levelSlider = document.getElementById('player-level-input');
    const levelDisplay = document.getElementById('player-level-display');

    if (levelSlider && levelDisplay) {
      levelSlider.addEventListener('input', () => {
        levelDisplay.textContent = levelSlider.value;
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('player-name-input');
      const name = nameInput.value;
      const level = parseInt(levelSlider.value, 10) || 5;

      try {
        store.addPlayer(name, level);
        nameInput.value = '';
        levelSlider.value = '5';
        levelDisplay.textContent = '5';
        this.renderAll();
        this.showToast('Spieler erfolgreich hinzugefügt', 'success');
      } catch (err) {
        this.showToast(err.message, 'error');
      }
    });
  }

  bindTournamentSetup() {
    const typeSelect = document.getElementById('tourney-type-select');
    const groupConfigGroup = document.getElementById('group-config-options');
    const teamGroupConfigGroup = document.getElementById('team-group-config-options');

    if (typeSelect) {
      typeSelect.addEventListener('change', () => {
        if (typeSelect.value === 'group' || typeSelect.value === 'group_ko') {
          if (groupConfigGroup) groupConfigGroup.classList.remove('hidden');
          if (teamGroupConfigGroup) teamGroupConfigGroup.classList.add('hidden');
        } else if (typeSelect.value === 'team_groups') {
          if (groupConfigGroup) groupConfigGroup.classList.add('hidden');
          if (teamGroupConfigGroup) teamGroupConfigGroup.classList.remove('hidden');
        } else {
          if (groupConfigGroup) groupConfigGroup.classList.add('hidden');
          if (teamGroupConfigGroup) teamGroupConfigGroup.classList.add('hidden');
        }
      });
    }

    const form = document.getElementById('create-tournament-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (store.players.length < 2) {
          this.showToast('Mindestens 2 Spieler erforderlich!', 'error');
          return;
        }

        const config = {
          name: document.getElementById('tourney-name-input').value || 'Turnier',
          sport: document.getElementById('tourney-sport-select').value || 'squash',
          type: typeSelect.value,
          seeded: document.getElementById('tourney-seeded-toggle').checked,
          playAllPositions: document.getElementById('tourney-play-all-toggle').checked,
          bestOf: parseInt(document.getElementById('tourney-bestof-select').value, 10) || 3,
          groupCount: parseInt(document.getElementById('tourney-groupcount-select').value, 10) || 2,
          teamGroupCount: parseInt(document.getElementById('tourney-teamcount-select') ? document.getElementById('tourney-teamcount-select').value : 2, 10) || 2,
          teamSize: parseInt(document.getElementById('tourney-teamsize-select') ? document.getElementById('tourney-teamsize-select').value : 3, 10) || 3,
          advancePerGroup: 2
        };

        this.openPlayerSelectionModal(config);
      });
    }

    const deleteTourneyBtn = document.getElementById('delete-tournament-btn');
    if (deleteTourneyBtn) {
      deleteTourneyBtn.addEventListener('click', () => {
        if (confirm('Möchtest du das Turnier wirklich abbrechen und löschen?')) {
          store.deleteTournament();
          this.renderAll();
          this.showToast('Turnier gelöscht.', 'info');
        }
      });
    }
  }

  openPlayerSelectionModal(config) {
    this.pendingTournamentConfig = config;
    const listEl = document.getElementById('player-selection-list');
    const countBadge = document.getElementById('selected-players-count-badge');
    const selectAllCheckbox = document.getElementById('select-all-players-checkbox');

    if (!listEl) return;

    selectAllCheckbox.checked = true;

    const renderList = () => {
      listEl.innerHTML = store.players.map(p => `
        <label class="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-xl p-3 cursor-pointer hover:border-slate-700 transition-colors">
          <div class="flex items-center space-x-3">
            <input type="checkbox" value="${p.id}" checked class="player-select-checkbox w-4 h-4 accent-sky-500 rounded bg-slate-900 border-slate-700">
            <div>
              <span class="font-semibold text-slate-200 text-sm block">${escapeHtml(p.name)}</span>
              <span class="text-xs text-sky-400">Level ${p.level}</span>
            </div>
          </div>
        </label>
      `).join('');

      const checkboxes = listEl.querySelectorAll('.player-select-checkbox');
      const updateCount = () => {
        const selected = Array.from(checkboxes).filter(cb => cb.checked);
        countBadge.textContent = `${selected.length} ausgewählt`;
        const startBtn = document.getElementById('confirm-start-tournament-btn');
        if (startBtn) {
          startBtn.textContent = `Mit ${selected.length} Spielern starten 🚀`;
        }
      };

      checkboxes.forEach(cb => {
        cb.addEventListener('change', updateCount);
      });
      updateCount();
    };

    renderList();

    selectAllCheckbox.onchange = () => {
      const checkboxes = listEl.querySelectorAll('.player-select-checkbox');
      checkboxes.forEach(cb => cb.checked = selectAllCheckbox.checked);
      const selected = Array.from(checkboxes).filter(cb => cb.checked);
      countBadge.textContent = `${selected.length} ausgewählt`;
      const startBtn = document.getElementById('confirm-start-tournament-btn');
      if (startBtn) {
        startBtn.textContent = `Mit ${selected.length} Spielern starten 🚀`;
      }
    };

    document.getElementById('player-select-modal').classList.remove('hidden');
  }

  bindPlayerSelectionModal() {
    const closeBtn = document.getElementById('close-player-select-modal-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        document.getElementById('player-select-modal').classList.add('hidden');
      });
    }

    const confirmBtn = document.getElementById('confirm-start-tournament-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        const listEl = document.getElementById('player-selection-list');
        const checkboxes = listEl.querySelectorAll('.player-select-checkbox');
        const selectedIds = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);

        if (selectedIds.length < 2) {
          this.showToast('Mindestens 2 Spieler müssen ausgewählt sein!', 'error');
          return;
        }

        const selectedPlayers = selectedIds.map(id => store.getPlayerById(id)).filter(Boolean);

        try {
          const config = {
            ...this.pendingTournamentConfig,
            players: selectedPlayers
          };
          const newT = TournamentEngine.createTournament(config);
          store.setTournament(newT);
          document.getElementById('player-select-modal').classList.add('hidden');
          this.renderAll();
          this.showToast('Turnier gestartet!', 'success');
        } catch (err) {
          this.showToast(err.message, 'error');
        }
      });
    }
  }

  renderTournamentTab() {
    const setupCard = document.getElementById('tournament-setup-card');
    const activeCard = document.getElementById('tournament-active-card');
    if (!setupCard || !activeCard) return;

    if (!store.hasActiveTournament()) {
      setupCard.classList.remove('hidden');
      activeCard.classList.add('hidden');
    } else {
      setupCard.classList.add('hidden');
      activeCard.classList.remove('hidden');
      this.renderActiveTournament();
    }
  }

  renderActiveTournament() {
    const t = store.tournament;
    if (!t) return;

    document.getElementById('active-tourney-title').textContent = t.name;
    let typeLabel = 'K.O.-System';
    if (t.type === TournamentTypes.GROUP) typeLabel = 'Gruppenphase';
    else if (t.type === TournamentTypes.GROUP_KO) typeLabel = 'Gruppe + Play-off';
    else if (t.type === TournamentTypes.TEAM_GROUPS) typeLabel = 'Team-Gruppen';
    document.getElementById('active-tourney-subtitle').textContent = `${typeLabel} • Best-of-${t.bestOf} • ${t.seeded ? 'Gesetzt' : 'Zufall'}`;

    const container = document.getElementById('tournament-bracket-container');
    if (!container) return;

    const playersMap = {};
    store.players.forEach(p => playersMap[p.id] = p);

    let html = '';

    if (t.type === TournamentTypes.TEAM_GROUPS) {
      html += this.renderTeamGroupsTournament(t, playersMap);
    } else if (t.groups && t.groups.length > 0) {
      const allCompleted = t.groups.every(g => TournamentEngine.areAllGroupMatchesCompleted([g]));
      if (allCompleted) {
        const lastGroup = t.groups[t.groups.length - 1];
        const finalStandings = TournamentEngine.computeGroupStandings(lastGroup, playersMap);
        const champion = finalStandings[0] ? playersMap[finalStandings[0].playerId] : null;
        if (champion) {
          html += `
            <div class="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-center space-y-2 mb-6 shadow-lg">
              <div class="text-3xl">🏆</div>
              <h3 class="font-bold text-emerald-400 text-base">Turnier beendet!</h3>
              <p class="text-xs text-slate-300">Gesamtsieger: <strong class="text-slate-100 text-sm">${escapeHtml(champion.name)}</strong></p>
            </div>
          `;
        }
      }

      html += `<div class="space-y-6 mb-8">`;
      html += `<h3 class="text-md font-bold text-sky-400 flex items-center justify-between">
                <span>Gruppenphase</span>
                ${t.type === TournamentTypes.GROUP_KO && t.phase === 'group_phase' ? `<button id="proceed-to-playoffs-btn" class="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow">Play-offs starten</button>` : ''}
              </h3>`;

      t.groups.forEach(g => {
        const standings = TournamentEngine.computeGroupStandings(g, playersMap);
        html += `
          <div class="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 shadow-md">
            <h4 class="font-bold text-slate-200 text-sm mb-3 pb-2 border-b border-slate-700/60">${g.name} - Tabelle</h4>
            <div class="overflow-x-auto mb-4">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="text-slate-400 border-b border-slate-700">
                    <th class="py-2 px-2">Rang & Name</th>
                    <th class="py-2 px-1 text-center">Sp</th>
                    <th class="py-2 px-1 text-center">S</th>
                    <th class="py-2 px-1 text-center">N</th>
                    <th class="py-2 px-1 text-center">Sätze</th>
                    <th class="py-2 px-1 text-center">Punkte</th>
                    <th class="py-2 px-1 text-center">+/-</th>
                    <th class="py-2 px-2 text-right">Pkt</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-700/50">
        `;

        standings.forEach((st, idx) => {
          const isQualified = t.type === TournamentTypes.GROUP_KO && idx < (t.advancePerGroup || 2);
          const originLabel = t.playerOrigins ? t.playerOrigins[st.playerId] : null;
          html += `
            <tr class="${isQualified ? 'bg-sky-500/10 font-medium' : ''}">
              <td class="py-2 px-2 flex items-center space-x-2">
                <span class="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-300">${idx + 1}</span>
                <div>
                  <span class="text-slate-200 truncate max-w-[120px] block">${escapeHtml(st.name)}</span>
                  ${originLabel ? `<span class="text-[9px] text-sky-400 font-normal">(${originLabel})</span>` : ''}
                </div>
                ${isQualified ? '<span class="text-[10px] text-sky-400 bg-sky-500/20 px-1.5 py-0.5 rounded">Q</span>' : ''}
              </td>
              <td class="py-2 px-1 text-center text-slate-300">${st.played}</td>
              <td class="py-2 px-1 text-center text-emerald-400">${st.won}</td>
              <td class="py-2 px-1 text-center text-red-400">${st.lost}</td>
              <td class="py-2 px-1 text-center text-slate-300">${st.setsWon}:${st.setsLost}</td>
              <td class="py-2 px-1 text-center text-slate-300">${st.pointsWon}:${st.pointsLost}</td>
              <td class="py-2 px-1 text-center ${st.pointDiff > 0 ? 'text-emerald-400' : (st.pointDiff < 0 ? 'text-red-400' : 'text-slate-300')}">${st.pointDiff >= 0 ? '+' + st.pointDiff : st.pointDiff}</td>
              <td class="py-2 px-2 text-right font-bold text-sky-400">${st.tournamentPoints}</td>
            </tr>
          `;
        });

        html += `</tbody></table></div><h5 class="text-xs font-semibold text-slate-400 mb-2">Begegnungen</h5><div class="space-y-2">`;

        g.matches.forEach(m => {
          const p1 = playersMap[m.player1Id];
          const p2 = playersMap[m.player2Id];
          const statusBadge = this.getMatchStatusBadge(m);
          html += `
            <div class="match-item bg-slate-900/60 border ${m.isCompleted ? 'border-emerald-500/30' : (m.sets && m.sets.length > 0 ? 'border-amber-500/30' : 'border-slate-700/50')} rounded-xl p-3 flex items-center justify-between cursor-pointer" data-id="${m.id}">
              <div class="space-y-1 text-xs flex-1">
                <div class="flex justify-between items-center pr-4 ${m.winnerId === m.player1Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                  <span>${escapeHtml(p1 ? p1.name : 'TBD')}</span>
                  <span class="bg-slate-800 px-2 py-0.5 rounded font-mono">${m.score1}</span>
                </div>
                <div class="flex justify-between items-center pr-4 ${m.winnerId === m.player2Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                  <span>${escapeHtml(p2 ? p2.name : 'TBD')}</span>
                  <span class="bg-slate-800 px-2 py-0.5 rounded font-mono">${m.score2}</span>
                </div>
              </div>
              <div class="text-right pl-2 border-l border-slate-700/50">
                ${statusBadge}
              </div>
            </div>
          `;
        });

        html += `</div></div>`;
      });
      html += `</div>`;
    }

    if (t.matches && t.matches.length > 0 && (t.type === TournamentTypes.KO || t.phase === 'playoff_phase')) {
      html += `<div class="space-y-6"><h3 class="text-md font-bold text-sky-400">Turnierbaum / Play-offs</h3>`;
      const roundsMap = {};
      t.matches.forEach(m => {
        if (!roundsMap[m.round]) roundsMap[m.round] = [];
        roundsMap[m.round].push(m);
      });

      Object.keys(roundsMap).sort().forEach(roundNum => {
        html += `<div class="space-y-3"><h4 class="text-xs font-semibold text-slate-400 uppercase">Runde ${roundNum}</h4><div class="grid grid-cols-1 md:grid-cols-2 gap-3">`;
        roundsMap[roundNum].forEach(m => {
          const p1 = playersMap[m.player1Id];
          const p2 = playersMap[m.player2Id];
          const origin1 = t.playerOrigins && p1 ? t.playerOrigins[p1.id] : null;
          const origin2 = t.playerOrigins && p2 ? t.playerOrigins[p2.id] : null;

          let badge = '';
          if (m.bracket === 'pos3') badge = '<span class="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded">Platz 3</span>';
          else if (m.bracket === 'pos5') badge = '<span class="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded">Platz 5</span>';
          else if (m.bracket === 'pos7') badge = '<span class="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded">Platz 7</span>';

          const statusBadge = this.getMatchStatusBadge(m);

          html += `
            <div class="match-item bg-slate-800/80 border ${m.isCompleted ? 'border-emerald-500/30' : (m.sets && m.sets.length > 0 ? 'border-amber-500/30' : 'border-slate-700/60')} rounded-xl p-3 shadow-md cursor-pointer" data-id="${m.id}">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold text-slate-400">${escapeHtml(m.title)}</span>
                <div class="flex items-center space-x-1.5">${badge}${statusBadge}</div>
              </div>
              <div class="space-y-1.5 text-sm">
                <div class="flex justify-between items-center ${m.winnerId === m.player1Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                  <div class="truncate pr-2">
                    <span>${escapeHtml(p1 ? p1.name : 'TBD')}</span>
                    ${origin1 ? `<span class="text-[10px] text-sky-400 font-normal ml-1">(${origin1})</span>` : ''}
                  </div>
                  <span class="bg-slate-900 px-2.5 py-0.5 rounded font-mono text-xs">${m.score1}</span>
                </div>
                <div class="flex justify-between items-center ${m.winnerId === m.player2Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                  <div class="truncate pr-2">
                    <span>${escapeHtml(p2 ? p2.name : 'TBD')}</span>
                    ${origin2 ? `<span class="text-[10px] text-sky-400 font-normal ml-1">(${origin2})</span>` : ''}
                  </div>
                  <span class="bg-slate-900 px-2.5 py-0.5 rounded font-mono text-xs">${m.score2}</span>
                </div>
              </div>
            </div>
          `;
        });
        html += `</div></div>`;
      });
      html += `</div>`;
    }

    container.innerHTML = html;

    container.querySelectorAll('.match-item').forEach(item => {
      item.addEventListener('click', () => this.openScoreModal(item.getAttribute('data-id')));
    });

    const playoffBtn = document.getElementById('proceed-to-playoffs-btn');
    if (playoffBtn) {
      playoffBtn.addEventListener('click', () => {
        if (!TournamentEngine.areAllGroupMatchesCompleted(t.groups)) {
          this.showToast('Bitte erst alle Gruppenspiele beenden!', 'error');
          return;
        }
        TournamentEngine.generatePlayoffsFromGroups(t, playersMap);
        store.setTournament(t);
        this.renderAll();
        this.showToast('Play-offs gestartet!', 'success');
      });
    }
  }

  bindScoreModal() {
    document.getElementById('close-modal-btn').addEventListener('click', () => this.closeScoreModal());
    document.getElementById('save-score-btn').addEventListener('click', () => this.saveScoreFromModal());
    document.getElementById('add-set-row-btn').addEventListener('click', () => this.appendSetRow());
  }

  openScoreModal(matchId) {
    const t = store.tournament;
    if (!t) return;

    let match = null;
    if (t.matches) match = t.matches.find(m => m.id === matchId);
    if (!match && t.groups) {
      for (const g of t.groups) {
        const found = g.matches.find(m => m.id === matchId);
        if (found) { match = found; break; }
      }
    }
    if (!match && t.teamMatches) {
      for (const tm of t.teamMatches) {
        const found = tm.individualMatches.find(m => m.id === matchId);
        if (found) { match = found; break; }
      }
    }

    if (!match || match.isBye) return;
    this.activeModalMatch = match;

    const playersMap = {};
    store.players.forEach(p => playersMap[p.id] = p);
    const p1 = playersMap[match.player1Id];
    const p2 = playersMap[match.player2Id];

    if (!p1 || !p2) {
      this.showToast('Begegnung unvollständig!', 'error');
      return;
    }

    document.getElementById('modal-match-title').textContent = match.title || 'Spielstand';
    document.getElementById('modal-p1-name').textContent = p1.name;
    document.getElementById('modal-p2-name').textContent = p2.name;

    const modalSubtitle = document.getElementById('score-modal').querySelector('p');
    if (modalSubtitle) {
      modalSubtitle.textContent = t.sport === 'padel' ? 'Padel (Satz bis 6 / Tie-Break)' : 'Squash Rally Point (bis 11)';
    }

    const container = document.getElementById('sets-input-container');
    container.innerHTML = '';

    const existingSets = match.sets && match.sets.length > 0 ? match.sets : [{ p1: '', p2: '' }, { p1: '', p2: '' }];
    existingSets.forEach((s, idx) => this.appendSetRow(s.p1, s.p2, idx + 1));

    document.getElementById('score-modal').classList.remove('hidden');
  }

  closeScoreModal() {
    document.getElementById('score-modal').classList.add('hidden');
    this.activeModalMatch = null;
  }

  getMatchStatusBadge(m) {
    if (m.isCompleted) {
      return '<span class="text-[10px] uppercase font-semibold px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">Beendet</span>';
    } else if (m.sets && m.sets.length > 0) {
      return '<span class="text-[10px] uppercase font-semibold px-2 py-1 rounded bg-amber-500/20 text-amber-400">Unvollständig</span>';
    } else {
      return '<span class="text-[10px] uppercase font-semibold px-2 py-1 rounded bg-slate-800 text-slate-400">Offen</span>';
    }
  }

  appendSetRow(val1 = '', val2 = '', setNum = null) {
    const t = store.tournament;
    const bestOf = t ? (t.bestOf || 3) : 3;
    const container = document.getElementById('sets-input-container');
    const currentCount = container.children.length;

    if (currentCount >= bestOf) {
      this.showToast(`Maximal ${bestOf} Sätze im Modus "Best of ${bestOf}" erlaubt.`, 'error');
      return;
    }

    const num = setNum || currentCount + 1;

    const row = document.createElement('div');
    row.className = 'flex items-center space-x-3 bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/50';
    row.innerHTML = `
      <span class="text-xs font-bold text-slate-400 w-12">Satz ${num}</span>
      <input type="number" min="0" max="30" value="${val1 !== null && val1 !== undefined ? val1 : ''}" class="set-p1-input w-20 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-center text-slate-200 font-mono text-sm">
      <span class="text-slate-500 font-bold">:</span>
      <input type="number" min="0" max="30" value="${val2 !== null && val2 !== undefined ? val2 : ''}" class="set-p2-input w-20 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-center text-slate-200 font-mono text-sm">
    `;
    container.appendChild(row);
  }

  saveScoreFromModal() {
    if (!this.activeModalMatch) return;

    const rows = document.getElementById('sets-input-container').children;
    const sets = [];

    for (let i = 0; i < rows.length; i++) {
      const p1Val = rows[i].querySelector('.set-p1-input').value;
      const p2Val = rows[i].querySelector('.set-p2-input').value;
      if (p1Val !== '' && p2Val !== '') {
        sets.push({ p1: parseInt(p1Val, 10), p2: parseInt(p2Val, 10) });
      }
    }

    try {
      const sport = store.tournament ? (store.tournament.sport || 'squash') : 'squash';
      const rules = SportRules[sport] || SportRules.squash;
      const updated = store.updateMatch(
        this.activeModalMatch.id,
        sets,
        (sList, bestOf) => rules.evaluateMatch(sList, bestOf)
      );

      if (updated && store.tournament) {
        const t = store.tournament;
        if (t.matches) {
          TournamentEngine.propagateWinners(t.matches);
          store.setTournament(t);
        }
      }

      this.closeScoreModal();
      this.renderAll();
      if (!store.tournament) {
        this.showToast('Turnier abgeschlossen & ins Archiv verschoben! 🏆', 'success');
      } else {
        this.showToast('Ergebnis gespeichert', 'success');
      }
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  bindArchiveModal() {
    const closeBtn = document.getElementById('close-archive-modal-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeArchiveModal());
    }
  }

  closeArchiveModal() {
    document.getElementById('archive-detail-modal').classList.add('hidden');
  }

  renderReadOnlyGroups(t, playersMap) {
    if (!t.groups || t.groups.length === 0) return '';
    let html = `<div class="space-y-6 mb-8"><h3 class="text-md font-bold text-sky-400">Gruppenphase</h3>`;
    t.groups.forEach(g => {
      const standings = TournamentEngine.computeGroupStandings(g, playersMap);
      html += `
        <div class="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 shadow-md">
          <h4 class="font-bold text-slate-200 text-sm mb-3 pb-2 border-b border-slate-700/60">${g.name} - Tabelle</h4>
          <div class="overflow-x-auto mb-4">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="text-slate-400 border-b border-slate-700">
                  <th class="py-2 px-2">Rang & Name</th>
                  <th class="py-2 px-1 text-center">Sp</th>
                  <th class="py-2 px-1 text-center">S</th>
                  <th class="py-2 px-1 text-center">N</th>
                  <th class="py-2 px-1 text-center">Sätze</th>
                  <th class="py-2 px-2 text-right">Pkt</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-700/50">
      `;
      standings.forEach((st, idx) => {
        html += `
          <tr>
            <td class="py-2 px-2 flex items-center space-x-2">
              <span class="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-300">${idx + 1}</span>
              <span class="text-slate-200">${escapeHtml(st.name)}</span>
            </td>
            <td class="py-2 px-1 text-center text-slate-300">${st.played}</td>
            <td class="py-2 px-1 text-center text-emerald-400">${st.won}</td>
            <td class="py-2 px-1 text-center text-red-400">${st.lost}</td>
            <td class="py-2 px-1 text-center text-slate-300">${st.setsWon}:${st.setsLost}</td>
            <td class="py-2 px-2 text-right font-bold text-sky-400">${st.tournamentPoints}</td>
          </tr>
        `;
      });
      html += `</tbody></table></div><div class="space-y-2">`;
      g.matches.forEach(m => {
        const p1 = playersMap[m.player1Id];
        const p2 = playersMap[m.player2Id];
        html += `
          <div class="bg-slate-900/60 border border-slate-700/50 rounded-xl p-2.5 flex items-center justify-between text-xs">
            <div class="flex-1 space-y-1 pr-2">
              <div class="flex justify-between ${m.winnerId === m.player1Id ? 'font-bold text-sky-400' : 'text-slate-200'}"><span>${escapeHtml(p1 ? p1.name : 'TBD')}</span><span class="font-mono">${m.score1}</span></div>
              <div class="flex justify-between ${m.winnerId === m.player2Id ? 'font-bold text-sky-400' : 'text-slate-200'}"><span>${escapeHtml(p2 ? p2.name : 'TBD')}</span><span class="font-mono">${m.score2}</span></div>
            </div>
            <span class="text-[10px] uppercase font-semibold px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">Beendet</span>
          </div>
        `;
      });
      html += `</div></div>`;
    });
    html += `</div>`;
    return html;
  }

  renderReadOnlyBracket(t, playersMap) {
    if (!t.matches || t.matches.length === 0) return '';
    let html = `<div class="space-y-6"><h3 class="text-md font-bold text-sky-400">Turnierbaum / Play-offs</h3>`;
    const roundsMap = {};
    t.matches.forEach(m => {
      if (!roundsMap[m.round]) roundsMap[m.round] = [];
      roundsMap[m.round].push(m);
    });
    Object.keys(roundsMap).sort().forEach(roundNum => {
      html += `<div class="space-y-3"><h4 class="text-xs font-semibold text-slate-400 uppercase">Runde ${roundNum}</h4><div class="grid grid-cols-1 md:grid-cols-2 gap-3">`;
      roundsMap[roundNum].forEach(m => {
        const p1 = playersMap[m.player1Id];
        const p2 = playersMap[m.player2Id];
        html += `
          <div class="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 shadow-md text-xs space-y-2">
            <div class="flex items-center justify-between font-semibold text-slate-400">
              <span>${escapeHtml(m.title)}</span>
              <span class="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">Beendet</span>
            </div>
            <div class="space-y-1">
              <div class="flex justify-between items-center ${m.winnerId === m.player1Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                <span>${escapeHtml(p1 ? p1.name : 'TBD')}</span><span class="font-mono bg-slate-900 px-2 py-0.5 rounded">${m.score1}</span>
              </div>
              <div class="flex justify-between items-center ${m.winnerId === m.player2Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                <span>${escapeHtml(p2 ? p2.name : 'TBD')}</span><span class="font-mono bg-slate-900 px-2 py-0.5 rounded">${m.score2}</span>
              </div>
            </div>
          </div>
        `;
      });
      html += `</div></div>`;
    });
    html += `</div>`;
    return html;
  }
  renderTeamTable(t, playersMap) {
    const teamStandings = TournamentEngine.computeTeamStandings(t, playersMap);
    let html = `
      <div class="space-y-6 mb-8">
        <h3 class="text-md font-bold text-sky-400">Team-Gesamttabelle</h3>
        <div class="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 shadow-md overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="text-slate-400 border-b border-slate-700">
                <th class="py-2 px-2">Rang & Team</th>
                <th class="py-2 px-1 text-center">Sp</th>
                <th class="py-2 px-1 text-center">S</th>
                <th class="py-2 px-1 text-center">U</th>
                <th class="py-2 px-1 text-center">N</th>
                <th class="py-2 px-1 text-center">Einzel</th>
                <th class="py-2 px-1 text-center">Sätze</th>
                <th class="py-2 px-1 text-center">+/-</th>
                <th class="py-2 px-2 text-right">Teampunkte</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-700/50">
    `;
    teamStandings.forEach((st, idx) => {
      html += `
        <tr class="${idx === 0 ? 'bg-sky-500/10 font-medium' : ''}">
          <td class="py-2 px-2 flex items-center space-x-2">
            <span class="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-300">${idx + 1}</span>
            <div>
              <span class="text-slate-200 font-bold block">${escapeHtml(st.name)}</span>
              <span class="text-[10px] text-slate-400">${st.players.map(p => escapeHtml(p.name)).join(', ')}</span>
            </div>
          </td>
          <td class="py-2 px-1 text-center text-slate-300">${st.played}</td>
          <td class="py-2 px-1 text-center text-emerald-400">${st.won}</td>
          <td class="py-2 px-1 text-center text-amber-400">${st.draws}</td>
          <td class="py-2 px-1 text-center text-red-400">${st.lost}</td>
          <td class="py-2 px-1 text-center text-slate-300">${st.individualWon}:${st.individualLost}</td>
          <td class="py-2 px-1 text-center text-slate-300">${st.setsWon}:${st.setsLost}</td>
          <td class="py-2 px-1 text-center ${st.pointDiff > 0 ? 'text-emerald-400' : (st.pointDiff < 0 ? 'text-red-400' : 'text-slate-300')}">${st.pointDiff >= 0 ? '+' + st.pointDiff : st.pointDiff}</td>
          <td class="py-2 px-2 text-right font-bold text-sky-400 text-sm">${st.teamPoints}</td>
        </tr>
      `;
    });
    html += `</tbody></table></div></div>`;
    return html;
  }

  renderTeamOverview(t, playersMap) {
    let html = `
      <h3 class="text-md font-bold text-sky-400 pt-2 mb-3">Team-Übersicht & Positionen</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
    `;
    t.teams.forEach(team => {
      html += `
        <div class="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-3 shadow-md space-y-2">
          <h4 class="font-bold text-slate-200 text-sm pb-1 border-b border-slate-700/60 flex justify-between items-center">
            <span>${escapeHtml(team.name)}</span>
            <span class="text-[10px] bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded">Größe: ${team.players.length}</span>
          </h4>
          <div class="space-y-1.5">
      `;
      team.players.forEach(tp => {
        const p = playersMap[tp.playerId];
        html += `
          <div class="flex items-center justify-between bg-slate-900/60 p-2 rounded-xl border border-slate-700/40 text-xs">
            <div class="flex items-center space-x-2">
              <span class="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold text-xs">P${tp.position}</span>
              <div>
                <span class="font-semibold text-slate-200">${escapeHtml(p ? p.name : tp.name)}</span>
                <span class="text-[10px] text-slate-400 ml-1">Lvl ${tp.level}</span>
              </div>
            </div>
            <span class="text-[10px] bg-slate-800 text-sky-400 px-2 py-0.5 rounded font-bold">Position ${tp.position}</span>
          </div>
        `;
      });
      html += `</div></div>`;
    });
    html += `</div>`;
    return html;
  }
  renderTeamMatchups(t, playersMap) {
    let html = `
      <h3 class="text-md font-bold text-sky-400 pt-2 mb-3">Begegnungen (Jeder gegen Jeden)</h3>
      <div class="space-y-4">
    `;
    t.teamMatches.forEach(tm => {
      const team1 = t.teams.find(x => x.id === tm.team1Id);
      const team2 = t.teams.find(x => x.id === tm.team2Id);
      html += `
        <div class="bg-slate-800/80 border ${tm.isCompleted ? 'border-emerald-500/40' : 'border-slate-700/60'} rounded-2xl p-4 shadow-md space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-slate-700/60">
            <h4 class="font-bold text-slate-100 text-sm">${escapeHtml(tm.title)}</h4>
            <span class="text-[10px] uppercase font-semibold px-2 py-1 rounded ${tm.isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-300'}">${tm.isCompleted ? 'Beendet' : 'Offen'}</span>
          </div>
          <div class="space-y-2">
      `;
      tm.individualMatches.forEach(im => {
        const p1 = playersMap[im.player1Id];
        const p2 = playersMap[im.player2Id];
        const statusBadge = this.getMatchStatusBadge(im);
        html += `
          <div class="match-item bg-slate-900/70 border ${im.isCompleted ? 'border-emerald-500/30' : (im.sets && im.sets.length > 0 ? 'border-amber-500/30' : 'border-slate-700/50')} rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-sky-500/50 transition-colors" data-id="${im.id}">
            <div class="space-y-1 text-xs flex-1 pr-3">
              <div class="text-[10px] text-sky-400 font-bold mb-0.5">Position ${im.position}</div>
              <div class="flex justify-between items-center ${im.winnerId === im.player1Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                <span>${escapeHtml(p1 ? p1.name : 'TBD')} <span class="text-[10px] text-slate-400">(${team1 ? team1.name : ''})</span></span>
                <span class="bg-slate-800 px-2 py-0.5 rounded font-mono">${im.score1}</span>
              </div>
              <div class="flex justify-between items-center ${im.winnerId === im.player2Id ? 'font-bold text-sky-400' : 'text-slate-200'}">
                <span>${escapeHtml(p2 ? p2.name : 'TBD')} <span class="text-[10px] text-slate-400">(${team2 ? team2.name : ''})</span></span>
                <span class="bg-slate-800 px-2 py-0.5 rounded font-mono">${im.score2}</span>
              </div>
            </div>
            <div class="text-right pl-3 border-l border-slate-700/50 flex-shrink-0">
              ${statusBadge}
            </div>
          </div>
        `;
      });
      html += `</div></div>`;
    });
    html += `</div>`;
    return html;
  }

  renderTeamGroupsTournament(t, playersMap) {
    const allCompleted = TournamentEngine.isTournamentCompleted(t);
    let html = '';
    if (allCompleted) {
      const standings = TournamentEngine.computeTeamStandings(t, playersMap);
      const topTeam = standings[0];
      if (topTeam) {
        html += `
          <div class="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-center space-y-2 mb-6 shadow-lg">
            <div class="text-3xl">🏆</div>
            <h3 class="font-bold text-emerald-400 text-base">Turnier beendet!</h3>
            <p class="text-xs text-slate-300">Gewinner-Team: <strong class="text-slate-100 text-sm">${escapeHtml(topTeam.name)}</strong></p>
          </div>
        `;
      }
    }
    html += this.renderTeamTable(t, playersMap);
    html += this.renderTeamOverview(t, playersMap);
    html += this.renderTeamMatchups(t, playersMap);
    return html;
  }

  renderReadOnlyTeamGroups(t, playersMap) {
    if (!t.teamMatches) return '';
    return this.renderTeamGroupsTournament(t, playersMap);
  }



  openArchiveModal(tourneyId) {
    const t = store.getArchivedTournamentById(tourneyId);
    if (!t) return;

    const playersMap = {};
    const sourcePlayers = t.snapshotPlayers || store.players;
    sourcePlayers.forEach(p => playersMap[p.id] = p);

    document.getElementById('archive-modal-title').textContent = t.name;
    let typeLabel = 'K.O.-System';
    if (t.type === TournamentTypes.GROUP) typeLabel = 'Gruppenphase';
    else if (t.type === TournamentTypes.GROUP_KO) typeLabel = 'Gruppe + Play-off';
    else if (t.type === TournamentTypes.TEAM_GROUPS) typeLabel = 'Team-Gruppen';
    document.getElementById('archive-modal-subtitle').textContent = `${typeLabel} • Archiviert am ${new Date(t.archivedAt || t.createdAt).toLocaleDateString('de-DE')}`;

    const champion = TournamentEngine.getTournamentWinner(t, playersMap);
    let html = '';
    if (champion) {
      html += `
        <div class="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-center space-y-2 mb-4 shadow-lg">
          <div class="text-3xl">🏆</div>
          <h3 class="font-bold text-emerald-400 text-base">Turniersieger</h3>
          <p class="text-xs text-slate-300"><strong class="text-slate-100 text-sm">${escapeHtml(champion.name)}</strong> (Level ${champion.level})</p>
        </div>
      `;
    }

    html += this.renderReadOnlyTeamGroups(t, playersMap);
    html += this.renderReadOnlyGroups(t, playersMap);
    html += this.renderReadOnlyBracket(t, playersMap);

    document.getElementById('archive-modal-content').innerHTML = html;
    document.getElementById('archive-detail-modal').classList.remove('hidden');
  }

  renderArchiveTab() {
    const listEl = document.getElementById('archive-list');
    const countEl = document.getElementById('archive-count');
    if (!listEl) return;

    countEl.textContent = store.archive.length;

    if (store.archive.length === 0) {
      listEl.innerHTML = `<div class="text-center py-8 text-slate-500 text-sm">Noch keine archivierten Turniere vorhanden.</div>`;
      return;
    }

    listEl.innerHTML = store.archive.map(t => {
      const playersMap = {};
      const sourcePlayers = t.snapshotPlayers || store.players;
      sourcePlayers.forEach(p => playersMap[p.id] = p);
      const champion = TournamentEngine.getTournamentWinner(t, playersMap);

      let typeLabel = 'K.O.-System';
      if (t.type === TournamentTypes.GROUP) typeLabel = 'Gruppenphase';
      else if (t.type === TournamentTypes.GROUP_KO) typeLabel = 'Gruppe + Play-off';
      else if (t.type === TournamentTypes.TEAM_GROUPS) typeLabel = 'Team-Gruppen';

      const dateStr = new Date(t.archivedAt || t.createdAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

      return `
        <div class="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 shadow-md space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="font-bold text-slate-100 text-sm">${escapeHtml(t.name)}</h4>
            <span class="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded">${dateStr}</span>
          </div>
          <div class="text-xs text-slate-300 flex items-center justify-between">
            <span>Modus: <strong class="text-slate-200">${typeLabel}</strong></span>
            <span>Gewinner: <strong class="text-emerald-400">${champion ? escapeHtml(champion.name) : 'Keiner'}</strong></span>
          </div>
          <div class="flex items-center space-x-2 pt-1 border-t border-slate-700/50">
            <button class="view-archive-btn flex-1 py-2 bg-sky-600/20 hover:bg-sky-600/30 text-sky-400 border border-sky-500/30 rounded-lg text-xs font-semibold transition-colors" data-id="${t.id}">Details ansehen</button>
            <button class="delete-archive-btn px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-semibold transition-colors" data-id="${t.id}" title="Löschen">Löschen</button>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.view-archive-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.openArchiveModal(btn.getAttribute('data-id'));
      });
    });

    listEl.querySelectorAll('.delete-archive-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Möchtest du dieses archivierte Turnier wirklich dauerhaft löschen?')) {
          store.deleteArchivedTournament(btn.getAttribute('data-id'));
          this.renderAll();
          this.showToast('Archiviertes Turnier gelöscht.', 'info');
        }
      });
    });
  }

  showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `fixed bottom-20 left-1/2 transform -translate-x-1/2 px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold z-50 transition-all ${
      type === 'error' ? 'bg-red-500 text-white' : (type === 'info' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-slate-950')
    }`;

    toast.classList.remove('hidden', 'opacity-0');
    setTimeout(() => {
      toast.classList.add('opacity-0');
      setTimeout(() => toast.classList.add('hidden'), 300);
    }, 2500);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
}
