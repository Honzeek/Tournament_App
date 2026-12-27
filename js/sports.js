/**
 * sports.js - Regelwerke & Satzvalidierung
 * Fokus: Squash (Rally Point System bis 11, min. 2 Vorsprung).
 */

export const Sports = {
  SQUASH: 'squash',
  PADEL: 'padel'
};

export const SportRules = {
  [Sports.SQUASH]: {
    name: 'Squash',
    pointsToWinSet: 11,
    minLead: 2,
    defaultBestOf: 3,

    validateSet(score1, score2) {
      if (score1 == null || score2 == null || score1 === '' || score2 === '' || isNaN(score1) || isNaN(score2)) {
        return { isValid: false, message: 'Punktzahl darf nicht leer sein.' };
      }
      const s1 = parseInt(score1, 10);
      const s2 = parseInt(score2, 10);
      if (s1 < 0 || s2 < 0) {
        return { isValid: false, message: 'Punktzahl kann nicht negativ sein.' };
      }
      if (s1 > 30 || s2 > 30) {
        return { isValid: false, message: 'Maximale Punktzahl pro Satz überschritten (max. 30).' };
      }
      if (s1 === s2) {
        return { isValid: false, message: `Ein Satz kann nicht unentschieden enden (erhalten: ${s1}:${s2}). Ein Satz muss mit mindestens 2 Punkten Vorsprung gewonnen werden (z. B. 11:9, 12:10 oder 13:11).` };
      }

      const winnerScore = Math.max(s1, s2);
      const loserScore = Math.min(s1, s2);

      if (winnerScore < 11) {
        return { isValid: false, message: `Der Gewinner muss mindestens 11 Punkte haben (aktueller Höchststand: ${winnerScore}).` };
      }

      if (loserScore <= 9) {
        if (winnerScore !== 11) {
          return { isValid: false, message: `Bei 9 oder weniger Punkten des Verlierers muss der Gewinner exakt 11 Punkte haben (erhalten: ${s1}:${s2}).` };
        }
      } else {
        // Tie-Break: loserScore >= 10
        if (winnerScore !== loserScore + 2) {
          return { isValid: false, message: `Ab 10 Punkten des Verlierers muss der Gewinner exakt 2 Punkte mehr haben als der Verlierer (erhalten: ${s1}:${s2}, z. B. 12:10 oder 14:12).` };
        }
      }

      return { isValid: true };
    },

    checkSetWinner(score1, score2) {
      const val = this.validateSet(score1, score2);
      if (!val.isValid) return null;
      return parseInt(score1, 10) > parseInt(score2, 10) ? 1 : 2;
    },

    evaluateMatch(sets, bestOf = 3) {
      const setsNeeded = Math.ceil(bestOf / 2); // 2 for Best of 3, 3 for Best of 5
      let p1Sets = 0;
      let p2Sets = 0;
      let p1TotalPoints = 0;
      let p2TotalPoints = 0;

      const validSets = [];
      for (let i = 0; i < sets.length; i++) {
        if (i >= bestOf) {
          throw new Error(`Es sind maximal ${bestOf} Sätze im Modus "Best of ${bestOf}" erlaubt.`);
        }

        const s = sets[i];
        if (s.p1 != null && s.p2 != null && s.p1 !== '' && s.p2 !== '') {
          // Check if match was already decided in previous sets
          if (p1Sets >= setsNeeded || p2Sets >= setsNeeded) {
            throw new Error(`Satz ${i + 1} kann nicht eingetragen werden, da ein Spieler bereits ${setsNeeded} Gewinnsätze erreicht hat.`);
          }

          const validation = this.validateSet(s.p1, s.p2);
          if (!validation.isValid) {
            throw new Error(`Satz ${i + 1} (${s.p1}:${s.p2}) ungültig: ${validation.message}`);
          }

          const s1 = parseInt(s.p1, 10);
          const s2 = parseInt(s.p2, 10);

          validSets.push({ p1: s1, p2: s2 });
          p1TotalPoints += s1;
          p2TotalPoints += s2;

          const setWinner = this.checkSetWinner(s1, s2);
          if (setWinner === 1) p1Sets++;
          else if (setWinner === 2) p2Sets++;
        }
      }

      let winner = null;
      let isCompleted = false;

      if (p1Sets >= setsNeeded) {
        winner = 1;
        isCompleted = true;
      } else if (p2Sets >= setsNeeded) {
        winner = 2;
        isCompleted = true;
      }

      return {
        p1Sets,
        p2Sets,
        p1TotalPoints,
        p2TotalPoints,
        sets: validSets,
        winner,
        isCompleted
      };
    }
  },

  [Sports.PADEL]: {
    name: 'Padel',
    defaultBestOf: 3,

    validateSet(score1, score2) {
      if (score1 == null || score2 == null || score1 === '' || score2 === '' || isNaN(score1) || isNaN(score2)) {
        return { isValid: false, message: 'Spielstand darf nicht leer sein.' };
      }
      const s1 = parseInt(score1, 10);
      const s2 = parseInt(score2, 10);
      if (s1 < 0 || s2 < 0) {
        return { isValid: false, message: 'Spielstand kann nicht negativ sein.' };
      }
      if (s1 === s2) {
        return { isValid: false, message: `Ein Padel-Satz kann nicht unentschieden enden (${s1}:${s2}).` };
      }

      const winnerScore = Math.max(s1, s2);
      const loserScore = Math.min(s1, s2);

      if (winnerScore === 6) {
        if (loserScore > 4) {
          return { isValid: false, message: `Bei einem Satzstand von 6:${loserScore} ist kein ausreichender Vorsprung von 2 Spielen vorhanden. 6:5 ist ungültig (wird bei 5:5 über 7:5 oder Tie-Break 7:6 entschieden).` };
        }
      } else if (winnerScore === 7) {
        if (loserScore !== 5 && loserScore !== 6) {
          return { isValid: false, message: `Ein Satzstand von 7 ist bei Padel nur bei 7:5 oder 7:6 (Tie-Break) zulässig (erhalten: ${s1}:${s2}).` };
        }
      } else {
        return { isValid: false, message: `Ungültiger Padel-Satzstand (${s1}:${s2}). Ein Satz wird bis 6 Spiele (mit min. 2 Vorsprung, z.B. 6:4) oder 7:5 bzw. 7:6 im Tie-Break gespielt.` };
      }

      return { isValid: true };
    },

    checkSetWinner(score1, score2) {
      const val = this.validateSet(score1, score2);
      if (!val.isValid) return null;
      return parseInt(score1, 10) > parseInt(score2, 10) ? 1 : 2;
    },

    evaluateMatch(sets, bestOf = 3) {
      const setsNeeded = Math.ceil(bestOf / 2);
      let p1Sets = 0;
      let p2Sets = 0;
      let p1TotalPoints = 0;
      let p2TotalPoints = 0;

      const validSets = [];
      for (let i = 0; i < sets.length; i++) {
        if (i >= bestOf) {
          throw new Error(`Es sind maximal ${bestOf} Sätze im Modus "Best of ${bestOf}" erlaubt.`);
        }

        const s = sets[i];
        if (s.p1 != null && s.p2 != null && s.p1 !== '' && s.p2 !== '') {
          if (p1Sets >= setsNeeded || p2Sets >= setsNeeded) {
            throw new Error(`Satz ${i + 1} kann nicht eingetragen werden, da ein Spieler bereits ${setsNeeded} Gewinnsätze erreicht hat.`);
          }

          const validation = this.validateSet(s.p1, s.p2);
          if (!validation.isValid) {
            throw new Error(`Satz ${i + 1} (${s.p1}:${s.p2}) ungültig: ${validation.message}`);
          }

          const s1 = parseInt(s.p1, 10);
          const s2 = parseInt(s.p2, 10);

          validSets.push({ p1: s1, p2: s2 });
          p1TotalPoints += s1;
          p2TotalPoints += s2;

          const setWinner = this.checkSetWinner(s1, s2);
          if (setWinner === 1) p1Sets++;
          else if (setWinner === 2) p2Sets++;
        }
      }

      let winner = null;
      let isCompleted = false;

      if (p1Sets >= setsNeeded) {
        winner = 1;
        isCompleted = true;
      } else if (p2Sets >= setsNeeded) {
        winner = 2;
        isCompleted = true;
      }

      return {
        p1Sets,
        p2Sets,
        p1TotalPoints,
        p2TotalPoints,
        sets: validSets,
        winner,
        isCompleted
      };
    }
  }
};
