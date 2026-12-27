/**
 * tournament.js - Turniergenerierung und Fortschrittslogik
 * Unterstützt:
 * 1. K.O.-System (mit optional "Alle Plätze ausspielen" / Platzierungsbaum)
 * 2. Gruppenphase (Round-Robin mit detaillierter Squash-Tabelle)
 * 3. Kombination (Gruppenphase -> Play-off der Gruppenbesten)
 * 4. Seeding nach Spielstärke (1-10) vs. Zufall
 */

export const TournamentTypes = {
  KO: 'ko',
  GROUP: 'group',
  GROUP_KO: 'group_ko',
  TEAM_GROUPS: 'team_groups'
};

export class TournamentEngine {
  /**
   * Erstellt ein neues Turnier basierend auf Einstellungen
   */
  static createTournament(config) {
    const {
      name = 'Squash Turnier',
      sport = 'squash',
      type = TournamentTypes.KO,
      seeded = true,
      playAllPositions = false,
      bestOf = 3,
      groupCount = 2,
      advancePerGroup = 2,
      teamSize = 3,
      teamGroupCount = 2,
      players = []
    } = config;

    const effectiveTeamGroupCount = type === TournamentTypes.TEAM_GROUPS ? teamGroupCount : groupCount;

    if (type === TournamentTypes.TEAM_GROUPS) {
      const req = teamSize * effectiveTeamGroupCount;
      if (players.length < req) {
        throw new Error(`Für ${effectiveTeamGroupCount} Teams à ${teamSize} Spieler werden mindestens ${req} Spieler benötigt (ausgewählt: ${players.length}).`);
      }
    } else if (players.length < 2) {
      throw new Error('Mindestens 2 Spieler erforderlich');
    }

    let sortedPlayers = [...players];
    if (seeded) {
      sortedPlayers.sort((a, b) => b.level - a.level);
    } else {
      for (let i = sortedPlayers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sortedPlayers[i], sortedPlayers[j]] = [sortedPlayers[j], sortedPlayers[i]];
      }
    }

    const tournamentData = {
      id: 'tourney_' + Date.now(),
      name,
      sport,
      type,
      seeded,
      playAllPositions,
      bestOf,
      createdAt: new Date().toISOString(),
      playerIds: players.map(p => p.id),
      snapshotPlayers: [...players],
      phase: type === TournamentTypes.GROUP_KO ? 'group_phase' : 'main',
      matches: [],
      groups: [],
      teams: [],
      teamMatches: []
    };

    if (type === TournamentTypes.KO) {
      tournamentData.matches = this.generateKOBracket(sortedPlayers, playAllPositions, seeded);
    } else if (type === TournamentTypes.GROUP) {
      tournamentData.groups = this.generateGroups(sortedPlayers, groupCount, seeded);
    } else if (type === TournamentTypes.GROUP_KO) {
      tournamentData.groups = this.generateGroups(sortedPlayers, groupCount, seeded);
      tournamentData.advancePerGroup = advancePerGroup;
    } else if (type === TournamentTypes.TEAM_GROUPS) {
      tournamentData.teamSize = teamSize;
      tournamentData.groupCount = effectiveTeamGroupCount;
      const teamResult = this.generateTeamGroups(sortedPlayers, teamSize, effectiveTeamGroupCount, seeded);
      tournamentData.teams = teamResult.teams;
      tournamentData.teamMatches = teamResult.teamMatches;
    }
  static generateTeamGroups(players, teamSize = 3, groupCount = 2, seeded = true) {
    const teams = [];
    for (let i = 0; i < groupCount; i++) {
      teams.push({
        id: `team_${i + 1}`,
        name: `Team ${String.fromCharCode(65 + i)}`,
        players: []
      });
    }

    const assignedPlayers = players.slice(0, teamSize * groupCount);
    let cur = 0;
    let forward = true;

    if (seeded) {
      for (const p of assignedPlayers) {
        teams[cur].players.push(p);
        if (forward) {
          if (cur === groupCount - 1) forward = false;
          else cur++;
        } else {
          if (cur === 0) forward = true;
          else cur--;
        }
      }
    } else {
      assignedPlayers.forEach((p, index) => {
        teams[index % groupCount].players.push(p);
      });
    }

    teams.forEach(team => {
      team.players.sort((a, b) => b.level - a.level);
      team.players = team.players.map((p, idx) => ({
        playerId: p.id,
        position: idx + 1,
        level: p.level,
        name: p.name
      }));
    });

    const teamMatches = [];
    let matchIdx = 1;
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        const team1 = teams[i];
        const team2 = teams[j];

        const individualMatches = [];
        for (let pos = 1; pos <= teamSize; pos++) {
          const p1Entry = team1.players.find(tp => tp.position === pos);
          const p2Entry = team2.players.find(tp => tp.position === pos);

          individualMatches.push({
            id: `TM_${team1.id}_${team2.id}_pos${pos}`,
            teamMatchId: `TM_${team1.id}_${team2.id}`,
            position: pos,
            title: `Pos. ${pos}: ${team1.name} vs ${team2.name}`,
            player1Id: p1Entry ? p1Entry.playerId : null,
            player2Id: p2Entry ? p2Entry.playerId : null,
            score1: 0,
            score2: 0,
            sets: [],
            winnerId: null,
            loserId: null,
            isCompleted: false
          });
        }

        teamMatches.push({
          id: `TM_${team1.id}_${team2.id}`,
          round: matchIdx++,
          team1Id: team1.id,
          team2Id: team2.id,
          title: `${team1.name} vs ${team2.name}`,
          individualMatches,
          isCompleted: false
        });
      }
    }

    return { teams, teamMatches };
  }

  static computeTeamStandings(tournament, allPlayersMap) {
    if (!tournament.teams) return [];
    const table = {};

    tournament.teams.forEach(t => {
      table[t.id] = {
        teamId: t.id,
        name: t.name,
        players: t.players,
        played: 0,
        won: 0,
        lost: 0,
        draws: 0,
        individualWon: 0,
        individualLost: 0,
        setsWon: 0,
        setsLost: 0,
        setDiff: 0,
        pointsWon: 0,
        pointsLost: 0,
        pointDiff: 0,
        teamPoints: 0
      };
    });

    if (tournament.teamMatches) {
      tournament.teamMatches.forEach(tm => {
        const t1 = table[tm.team1Id];
        const t2 = table[tm.team2Id];
        if (!t1 || !t2) return;

        let t1IndWon = 0;
        let t2IndWon = 0;
        let allDone = true;

        tm.individualMatches.forEach(im => {
          if (!im.isCompleted) {
            allDone = false;
            return;
          }

          const s1 = im.score1 || 0;
          const s2 = im.score2 || 0;
          t1.setsWon += s1;
          t1.setsLost += s2;
          t2.setsWon += s2;
          t2.setsLost += s1;

          if (Array.isArray(im.sets)) {
            im.sets.forEach(s => {
              t1.pointsWon += s.p1 || 0;
              t1.pointsLost += s.p2 || 0;
              t2.pointsWon += s.p2 || 0;
              t2.pointsLost += s.p1 || 0;
            });
          }

          if (im.winnerId === im.player1Id) {
            t1.individualWon++;
            t1.teamPoints++;
            t2.individualLost++;
            t1IndWon++;
          } else if (im.winnerId === im.player2Id) {
            t2.individualWon++;
            t2.teamPoints++;
            t1.individualLost++;
            t2IndWon++;
          }
        });

        tm.isCompleted = allDone;
        if (allDone) {
          t1.played++;
          t2.played++;
          if (t1IndWon > t2IndWon) {
            t1.won++;
            t2.lost++;
          } else if (t2IndWon > t1IndWon) {
            t2.won++;
            t1.lost++;
          } else {
            t1.draws++;
            t2.draws++;
          }
        }
      });
    }

    const result = Object.values(table).map(entry => {
      entry.setDiff = entry.setsWon - entry.setsLost;
      entry.pointDiff = entry.pointsWon - entry.pointsLost;
      return entry;
    });

    result.sort((a, b) => {
      if (b.teamPoints !== a.teamPoints) {
        return b.teamPoints - a.teamPoints;
      }
      if (b.setDiff !== a.setDiff) {
        return b.setDiff - a.setDiff;
      }
      if (b.pointDiff !== a.pointDiff) {
        return b.pointDiff - a.pointDiff;
      }
      return b.pointsWon - a.pointsWon;
    });

    return result;
  }



    return tournamentData;
  }

  /**
   * Generiert K.O.-Turnierbaum inklusive Freilose (Byes) und optionalem Platzierungsbaum
   */
  static generateKOBracket(players, playAllPositions = false, seeded = true) {
    const count = players.length;
    let bracketSize = 2;
    while (bracketSize < count) {
      bracketSize *= 2;
    }

    const slots = new Array(bracketSize).fill(null);

    if (seeded) {
      const seedOrder = this.getSeedOrder(bracketSize);
      for (let i = 0; i < bracketSize; i++) {
        const seedIndex = seedOrder[i] - 1;
        if (seedIndex < players.length) {
          slots[i] = players[seedIndex];
        }
      }
    } else {
      for (let i = 0; i < players.length; i++) {
        slots[i] = players[i];
      }
    }

    const matches = [];
    const totalRounds = Math.log2(bracketSize);
    const r1MatchesCount = bracketSize / 2;

    for (let i = 0; i < r1MatchesCount; i++) {
      const p1 = slots[i * 2];
      const p2 = slots[i * 2 + 1];

      const match = {
        id: `M_R1_${i + 1}`,
        round: 1,
        matchNum: i + 1,
        bracket: 'main',
        title: totalRounds === 1 ? 'Finale' : (totalRounds === 2 ? 'Halbfinale' : `Runde 1 - Spiel ${i + 1}`),
        player1Id: p1 ? p1.id : null,
        player2Id: p2 ? p2.id : null,
        score1: 0,
        score2: 0,
        sets: [],
        winnerId: null,
        loserId: null,
        isCompleted: false,
        isBye: false
      };

      if (p1 && !p2) {
        match.winnerId = p1.id;
        match.isCompleted = true;
        match.isBye = true;
      } else if (!p1 && p2) {
        match.winnerId = p2.id;
        match.isCompleted = true;
        match.isBye = true;
      }

      matches.push(match);
    }

    let prevRoundCount = r1MatchesCount;
    for (let r = 2; r <= totalRounds; r++) {
      const currentRoundCount = prevRoundCount / 2;
      for (let i = 0; i < currentRoundCount; i++) {
        let title = `Runde ${r} - Spiel ${i + 1}`;
        if (r === totalRounds) title = 'Finale';
        else if (r === totalRounds - 1) title = 'Halbfinale';
        else if (r === totalRounds - 2) title = 'Viertelfinale';

        matches.push({
          id: `M_R${r}_${i + 1}`,
          round: r,
          matchNum: i + 1,
          bracket: 'main',
          title,
          sourceMatch1: `M_R${r - 1}_${i * 2 + 1}`,
          sourceMatch2: `M_R${r - 1}_${i * 2 + 2}`,
          player1Id: null,
          player2Id: null,
          score1: 0,
          score2: 0,
          sets: [],
          winnerId: null,
          loserId: null,
          isCompleted: false
        });
      }
      prevRoundCount = currentRoundCount;
    }

    // Spiel um Platz 3
    if (playAllPositions && totalRounds >= 2) {
      matches.push({
        id: 'M_POS_3',
        round: totalRounds,
        matchNum: 1,
        bracket: 'pos3',
        title: 'Spiel um Platz 3',
        sourceLoser1: `M_R${totalRounds - 1}_1`,
        sourceLoser2: `M_R${totalRounds - 1}_2`,
        player1Id: null,
        player2Id: null,
        score1: 0,
        score2: 0,
        sets: [],
        winnerId: null,
        loserId: null,
        isCompleted: false
      });
    }

    // Platz 5-8
    if (playAllPositions && totalRounds >= 3) {
      matches.push({
        id: 'M_POS_5_8_SF1',
        round: totalRounds - 1,
        matchNum: 1,
        bracket: 'pos5_8',
        title: 'Platz 5-8 Halbfinale 1',
        sourceLoser1: `M_R${totalRounds - 2}_1`,
        sourceLoser2: `M_R${totalRounds - 2}_2`,
        player1Id: null,
        player2Id: null,
        score1: 0,
        score2: 0,
        sets: [],
        winnerId: null,
        loserId: null,
        isCompleted: false
      });
      matches.push({
        id: 'M_POS_5_8_SF2',
        round: totalRounds - 1,
        matchNum: 2,
        bracket: 'pos5_8',
        title: 'Platz 5-8 Halbfinale 2',
        sourceLoser1: `M_R${totalRounds - 2}_3`,
        sourceLoser2: `M_R${totalRounds - 2}_4`,
        player1Id: null,
        player2Id: null,
        score1: 0,
        score2: 0,
        sets: [],
        winnerId: null,
        loserId: null,
        isCompleted: false
      });
      matches.push({
        id: 'M_POS_5',
        round: totalRounds,
        matchNum: 1,
        bracket: 'pos5',
        title: 'Spiel um Platz 5',
        sourceMatch1: 'M_POS_5_8_SF1',
        sourceMatch2: 'M_POS_5_8_SF2',
        player1Id: null,
        player2Id: null,
        score1: 0,
        score2: 0,
        sets: [],
        winnerId: null,
        loserId: null,
        isCompleted: false
      });
      matches.push({
        id: 'M_POS_7',
        round: totalRounds,
        matchNum: 2,
        bracket: 'pos7',
        title: 'Spiel um Platz 7',
        sourceLoser1: 'M_POS_5_8_SF1',
        sourceLoser2: 'M_POS_5_8_SF2',
        player1Id: null,
        player2Id: null,
        score1: 0,
        score2: 0,
        sets: [],
        winnerId: null,
        loserId: null,
        isCompleted: false
      });
    }

    this.propagateWinners(matches);
    return matches;
  }

  static getSeedOrder(n) {
    let rounds = Math.log2(n) - 1;
    let pls = [1, 2];
    for (let i = 0; i < rounds; i++) {
      let next = [];
      let sum = Math.pow(2, i + 2) + 1;
      for (let j = 0; j < pls.length; j++) {
        next.push(pls[j]);
        next.push(sum - pls[j]);
      }
      pls = next;
    }
    return pls;
  }

  static generateGroups(players, groupCount = 2, seeded = true) {
    const safeGroupCount = Math.max(1, Math.min(groupCount, Math.floor(players.length / 2)));
    const groups = [];

    for (let i = 0; i < safeGroupCount; i++) {
      groups.push({
        id: `group_${i + 1}`,
        name: `Gruppe ${String.fromCharCode(65 + i)}`,
        playerIds: [],
        matches: []
      });
    }

    if (seeded) {
      let forward = true;
      let cur = 0;
      for (const p of players) {
        groups[cur].playerIds.push(p.id);
        if (forward) {
          if (cur === safeGroupCount - 1) forward = false;
          else cur++;
        } else {
          if (cur === 0) forward = true;
          else cur--;
        }
      }
    } else {
      players.forEach((p, index) => {
        groups[index % safeGroupCount].playerIds.push(p.id);
      });
    }

    groups.forEach((group, gIdx) => {
      const gPlayers = group.playerIds;
      let matchIdx = 1;
      for (let i = 0; i < gPlayers.length; i++) {
        for (let j = i + 1; j < gPlayers.length; j++) {
          group.matches.push({
            id: `MG_${gIdx + 1}_${matchIdx++}`,
            groupId: group.id,
            title: `${group.name} - Spiel ${matchIdx - 1}`,
            player1Id: gPlayers[i],
            player2Id: gPlayers[j],
            score1: 0,
            score2: 0,
            sets: [],
            winnerId: null,
            loserId: null,
            isCompleted: false
          });
        }
      }
    });

    return groups;
  }

  static computeGroupStandings(group, allPlayersMap) {
    const table = {};

    group.playerIds.forEach(pId => {
      const p = allPlayersMap[pId];
      table[pId] = {
        playerId: pId,
        name: p ? p.name : 'Unbekannt',
        level: p ? p.level : 0,
        played: 0,
        won: 0,
        lost: 0,
        setsWon: 0,
        setsLost: 0,
        setDiff: 0,
        pointsWon: 0,
        pointsLost: 0,
        pointDiff: 0,
        tournamentPoints: 0
      };
    });

    group.matches.forEach(m => {
      if (!m.isCompleted) return;

      const p1 = table[m.player1Id];
      const p2 = table[m.player2Id];
      if (!p1 || !p2) return;

      p1.played++;
      p2.played++;

      p1.setsWon += m.score1;
      p1.setsLost += m.score2;
      p2.setsWon += m.score2;
      p2.setsLost += m.score1;

      if (Array.isArray(m.sets)) {
        m.sets.forEach(s => {
          p1.pointsWon += s.p1 || 0;
          p1.pointsLost += s.p2 || 0;
          p2.pointsWon += s.p2 || 0;
          p2.pointsLost += s.p1 || 0;
        });
      }

      if (m.winnerId === m.player1Id) {
        p1.won++;
        p1.tournamentPoints += 2;
        p2.lost++;
      } else if (m.winnerId === m.player2Id) {
        p2.won++;
        p2.tournamentPoints += 2;
        p1.lost++;
      }
    });

    const result = Object.values(table).map(entry => {
      entry.setDiff = entry.setsWon - entry.setsLost;
      entry.pointDiff = entry.pointsWon - entry.pointsLost;
      return entry;
    });

    // Regel 1: Sortierung nach Match-Punkten, dann Punktedifferenz (+/-), dann erzielte Gesamtpunkte
    result.sort((a, b) => {
      if (b.tournamentPoints !== a.tournamentPoints) {
        return b.tournamentPoints - a.tournamentPoints;
      }
      if (b.pointDiff !== a.pointDiff) {
        return b.pointDiff - a.pointDiff;
      }
      return b.pointsWon - a.pointsWon;
    });

    return result;
  }

  static areAllGroupMatchesCompleted(groups) {
    if (!groups || groups.length === 0) return false;
    for (const g of groups) {
      for (const m of g.matches) {
        if (!m.isCompleted) return false;
      }
    }
    return true;
  }

  static checkAndGenerateFinalGroup(tournament, allPlayersMap) {
    if (tournament.type !== TournamentTypes.GROUP) return;
    if (!tournament.groups || tournament.groups.length <= 1) return;

    const preliminaryGroups = tournament.groups.filter(g => !g.isFinalGroup);
    if (preliminaryGroups.length <= 1) return;

    const hasFinalGroup = tournament.groups.some(g => g.isFinalGroup);
    if (hasFinalGroup) return;

    if (!this.areAllGroupMatchesCompleted(preliminaryGroups)) return;

    const winners = preliminaryGroups.map(g => {
      const standings = this.computeGroupStandings(g, allPlayersMap);
      return standings[0] ? standings[0].playerId : null;
    }).filter(Boolean);

    if (winners.length < 2) return;

    const finalMatches = [];
    let matchIdx = 1;
    for (let i = 0; i < winners.length; i++) {
      for (let j = i + 1; j < winners.length; j++) {
        finalMatches.push({
          id: `MG_FINAL_${matchIdx++}`,
          groupId: 'group_final',
          title: `Gruppensieger-Gruppe - Spiel ${matchIdx - 1}`,
          player1Id: winners[i],
          player2Id: winners[j],
          score1: 0,
          score2: 0,
          sets: [],
          winnerId: null,
          loserId: null,
          isCompleted: false
        });
      }
    }

    tournament.groups.push({
      id: 'group_final',
      name: 'Gruppensieger-Gruppe',
      playerIds: winners,
      matches: finalMatches,
      isFinalGroup: true
    });

    tournament.playerOrigins = tournament.playerOrigins || {};
    preliminaryGroups.forEach(g => {
      const standings = this.computeGroupStandings(g, allPlayersMap);
      if (standings[0]) {
        tournament.playerOrigins[standings[0].playerId] = `1. ${g.name}`;
      }
    });
  }

  static generatePlayoffsFromGroups(tournament, allPlayersMap) {
    const standingsPerGroup = tournament.groups.map(g => ({
      groupName: g.name,
      standings: this.computeGroupStandings(g, allPlayersMap)
    }));

    const groupWinners = [];
    const allRunnersUp = [];

    standingsPerGroup.forEach(gData => {
      const s = gData.standings;
      if (s[0]) {
        groupWinners.push({
          player: allPlayersMap[s[0].playerId],
          origin: `1. ${gData.groupName}`,
          stats: s[0]
        });
      }
      if (s[1]) {
        allRunnersUp.push({
          player: allPlayersMap[s[1].playerId],
          origin: `Bester 2. (${gData.groupName})`,
          stats: s[1]
        });
      }
    });

    // Sort runners-up by match points, then point diff, then points won
    allRunnersUp.sort((a, b) => {
      if (b.stats.tournamentPoints !== a.stats.tournamentPoints) {
        return b.stats.tournamentPoints - a.stats.tournamentPoints;
      }
      if (b.stats.pointDiff !== a.stats.pointDiff) {
        return b.stats.pointDiff - a.stats.pointDiff;
      }
      return b.stats.pointsWon - a.stats.pointsWon;
    });

    const winnerCount = groupWinners.length;
    let bracketSize = 4;
    while (bracketSize < winnerCount && bracketSize < 16) {
      bracketSize *= 2;
    }
    if (bracketSize < winnerCount) bracketSize = 16;

    const runnersUpNeeded = Math.max(0, bracketSize - winnerCount);
    const selectedRunnersUp = allRunnersUp.slice(0, runnersUpNeeded);

    const qualifiedEntries = [...groupWinners, ...selectedRunnersUp];
    const qualifiedPlayers = qualifiedEntries.map(e => e.player);

    tournament.playerOrigins = {};
    qualifiedEntries.forEach(e => {
      if (e.player) {
        tournament.playerOrigins[e.player.id] = e.origin;
      }
    });

    tournament.phase = 'playoff_phase';
    tournament.matches = this.generateKOBracket(qualifiedPlayers, tournament.playAllPositions, tournament.seeded);
    return tournament;
  }

  static propagateWinners(matches) {
    let changed = false;

    matches.forEach(m => {
      if (m.isCompleted && m.winnerId) {
        const nextForWinner = matches.find(next => next.sourceMatch1 === m.id || next.sourceMatch2 === m.id);
        if (nextForWinner) {
          if (nextForWinner.sourceMatch1 === m.id && nextForWinner.player1Id !== m.winnerId) {
            nextForWinner.player1Id = m.winnerId;
            changed = true;
          } else if (nextForWinner.sourceMatch2 === m.id && nextForWinner.player2Id !== m.winnerId) {
            nextForWinner.player2Id = m.winnerId;
            changed = true;
          }
        }
      }

      if (m.isCompleted && m.loserId) {
        const nextForLoser = matches.find(next => next.sourceLoser1 === m.id || next.sourceLoser2 === m.id);
        if (nextForLoser) {
          if (nextForLoser.sourceLoser1 === m.id && nextForLoser.player1Id !== m.loserId) {
            nextForLoser.player1Id = m.loserId;
            changed = true;
          } else if (nextForLoser.sourceLoser2 === m.id && nextForLoser.player2Id !== m.loserId) {
            nextForLoser.player2Id = m.loserId;
            changed = true;
          }
        }
      }
    });

    if (changed) {
      matches.forEach(m => {
        if (!m.isCompleted && m.player1Id && !m.player2Id && m.isBye) {
          m.winnerId = m.player1Id;
          m.isCompleted = true;
        }
      });
      this.propagateWinners(matches);
    }
  }

  static isTournamentCompleted(tournament) {
    if (!tournament) return false;
    if (tournament.type === TournamentTypes.KO) {
      if (!tournament.matches || tournament.matches.length === 0) return false;
      return tournament.matches.every(m => m.isCompleted);
    }
    if (tournament.type === TournamentTypes.GROUP) {
      if (!tournament.groups || tournament.groups.length === 0) return false;
      const allGroupsDone = tournament.groups.every(g => g.matches.every(m => m.isCompleted));
      if (!allGroupsDone) return false;
      if (tournament.groups.length > 1 && !tournament.groups.some(g => g.isFinalGroup)) {
        return false;
      }
      return true;
    }
    if (tournament.type === TournamentTypes.GROUP_KO) {
      if (tournament.phase === 'group_phase') {
        return false;
      }
      if (tournament.phase === 'playoff_phase') {
        if (!tournament.matches || tournament.matches.length === 0) return false;
        return tournament.matches.every(m => m.isCompleted);
      }
    }
    if (tournament.type === TournamentTypes.TEAM_GROUPS) {
      if (!tournament.teamMatches || tournament.teamMatches.length === 0) return false;
      return tournament.teamMatches.every(tm => tm.individualMatches.every(im => im.isCompleted));
    }
    return false;
  }

  static getTournamentWinner(tournament, playersMap) {
    if (!tournament) return null;
    if (tournament.matches && tournament.matches.length > 0) {
      const finalMatch = tournament.matches.slice().reverse().find(m => m.title === 'Finale' || m.bracket === 'main');
      if (finalMatch && finalMatch.isCompleted && finalMatch.winnerId) {
        return playersMap[finalMatch.winnerId] || null;
      }
    }
    if (tournament.groups && tournament.groups.length > 0) {
      const finalGroup = tournament.groups.find(g => g.isFinalGroup) || tournament.groups[tournament.groups.length - 1];
      if (finalGroup) {
        const standings = this.computeGroupStandings(finalGroup, playersMap);
        if (standings[0]) {
          return playersMap[standings[0].playerId] || null;
        }
      }
    }
    if (tournament.type === TournamentTypes.TEAM_GROUPS && tournament.teams) {
      const standings = this.computeTeamStandings(tournament, playersMap);
      if (standings[0]) {
        const topTeam = standings[0];
        const captain = topTeam.players[0] ? playersMap[topTeam.players[0].playerId] : null;
        return {
          id: topTeam.teamId,
          name: `${topTeam.name} (${topTeam.players.map(p => p.name).join(', ')})`,
          level: captain ? captain.level : 10
        };
      }
    }
    return null;
  }
}
