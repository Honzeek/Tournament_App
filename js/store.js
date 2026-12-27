/**
 * store.js - State-Management & LocalStorage Synchronisation
 */
import { TournamentEngine } from './tournament.js';

const STORAGE_KEYS = {
  PLAYERS: 'squash_tourney_players',
  TOURNAMENT: 'squash_tourney_active',
  ARCHIVE: 'squash_tourney_archive'
};

class Store {
  constructor() {
    this.players = this.loadPlayers();
    this.tournament = this.loadTournament();
    this.archive = this.loadArchive();
    this.checkAndArchiveTournament();
  }

  loadArchive() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ARCHIVE);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading archive:', e);
      return [];
    }
  }

  saveArchive() {
    try {
      localStorage.setItem(STORAGE_KEYS.ARCHIVE, JSON.stringify(this.archive));
    } catch (e) {
      console.error('Error saving archive:', e);
    }
  }

  checkAndArchiveTournament() {
    if (this.tournament && TournamentEngine.isTournamentCompleted(this.tournament)) {
      const archivedItem = {
        ...this.tournament,
        archivedAt: new Date().toISOString()
      };
      this.archive.unshift(archivedItem);
      this.saveArchive();
      this.tournament = null;
      this.saveTournament();
      return true;
    }
    return false;
  }

  deleteArchivedTournament(tourneyId) {
    this.archive = this.archive.filter(t => t.id !== tourneyId);
    this.saveArchive();
  }

  getArchivedTournamentById(tourneyId) {
    return this.archive.find(t => t.id === tourneyId) || null;
  }

  loadPlayers() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PLAYERS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Error loading players:', e);
    }
    // Default initial mock players for quick testing
    return [
      { id: 'p1', name: 'Alex Meyer', level: 9 },
      { id: 'p2', name: 'Stefan Bauer', level: 8 },
      { id: 'p3', name: 'Laura Schmidt', level: 7 },
      { id: 'p4', name: 'Marco Reus', level: 6 },
      { id: 'p5', name: 'Janina Weber', level: 6 },
      { id: 'p6', name: 'Christian Wolf', level: 5 },
      { id: 'p7', name: 'Dennis Koch', level: 4 },
      { id: 'p8', name: 'Tobias Richter', level: 3 }
    ];
  }

  savePlayers() {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(this.players));
    } catch (e) {
      console.error('Error saving players:', e);
    }
  }

  loadTournament() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TOURNAMENT);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error loading tournament:', e);
      return null;
    }
  }

  saveTournament() {
    try {
      if (this.tournament) {
        localStorage.setItem(STORAGE_KEYS.TOURNAMENT, JSON.stringify(this.tournament));
      } else {
        localStorage.removeItem(STORAGE_KEYS.TOURNAMENT);
      }
    } catch (e) {
      console.error('Error saving tournament:', e);
    }
  }

  // --- Spieler-Management ---

  addPlayer(name, level) {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Name darf nicht leer sein');
    const parsedLevel = parseInt(level, 10);
    const validLevel = isNaN(parsedLevel) ? 5 : Math.max(1, Math.min(10, parsedLevel));

    const newPlayer = {
      id: 'p_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      name: trimmed,
      level: validLevel
    };

    this.players.push(newPlayer);
    this.savePlayers();
    return newPlayer;
  }

  /**
   * Prüft, ob ein Spieler in einem laufenden Turnier eingesetzt ist
   */
  isPlayerInActiveTournament(playerId) {
    if (!this.tournament) return false;
    // Prüfen, ob die ID in den Teilnehmern des aktuellen Turniers ist
    return Array.isArray(this.tournament.playerIds) && this.tournament.playerIds.includes(playerId);
  }

  /**
   * Löscht Spieler nur, wenn kein aktives Turnier läuft, in dem er mitspielt.
   */
  deletePlayer(playerId) {
    if (this.isPlayerInActiveTournament(playerId)) {
      throw new Error('Spieler nimmt an einem laufenden Turnier teil und kann nicht gelöscht werden.');
    }
    this.players = this.players.filter(p => p.id !== playerId);
    this.savePlayers();
  }

  getPlayerById(id) {
    return this.players.find(p => p.id === id) || null;
  }

  // --- Turnier-Management ---

  hasActiveTournament() {
    return !!this.tournament;
  }

  setTournament(tournamentData) {
    this.tournament = tournamentData;
    this.saveTournament();
    this.checkAndArchiveTournament();
  }

  deleteTournament() {
    this.tournament = null;
    this.saveTournament();
  }

  updateMatch(matchId, sets, evaluateFunc) {
    if (!this.tournament) return null;

    let targetMatch = null;
    // Durchsuche Matches (in Bracket oder Gruppen)
    if (this.tournament.matches) {
      targetMatch = this.tournament.matches.find(m => m.id === matchId);
    }

    if (!targetMatch && this.tournament.groups) {
      for (const group of this.tournament.groups) {
        const found = group.matches.find(m => m.id === matchId);
        if (found) {
          targetMatch = found;
          break;
        }
      }
    }

    if (!targetMatch && this.tournament.teamMatches) {
      for (const tm of this.tournament.teamMatches) {
        const found = tm.individualMatches.find(m => m.id === matchId);
        if (found) {
          targetMatch = found;
          break;
        }
      }
    }

    if (!targetMatch) return null;

    const evaluation = evaluateFunc(sets, this.tournament.bestOf || 3);
    targetMatch.sets = evaluation.sets;
    targetMatch.score1 = evaluation.p1Sets;
    targetMatch.score2 = evaluation.p2Sets;
    targetMatch.isCompleted = evaluation.isCompleted;

    if (evaluation.isCompleted) {
      targetMatch.winnerId = evaluation.winner === 1 ? targetMatch.player1Id : targetMatch.player2Id;
      targetMatch.loserId = evaluation.winner === 1 ? targetMatch.player2Id : targetMatch.player1Id;
    } else {
      targetMatch.winnerId = null;
      targetMatch.loserId = null;
    }

    if (this.tournament.type === 'group') {
      const playersMap = {};
      this.players.forEach(p => playersMap[p.id] = p);
      TournamentEngine.checkAndGenerateFinalGroup(this.tournament, playersMap);
    }

    const archived = this.checkAndArchiveTournament();
    if (!archived) {
      this.saveTournament();
    }
    return targetMatch;
  }
}

export const store = new Store();
