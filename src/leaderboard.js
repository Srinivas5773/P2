/* ==========================================================================
   LEADERBOARD & PLAYER STATS SYSTEM
   Manages high scores, ranked player profiles, difficulty filters, and export/import.
   ========================================================================== */

class LeaderboardManager {
    constructor() {
        this.records = [];
        this.load();
    }

    addRecord(entry) {
        const record = {
            id: 'rec_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            playerName: entry.playerName || 'Player',
            score: Number(entry.score) || 0,
            difficulty: entry.difficulty || 'easy',
            maxCombo: Number(entry.maxCombo) || 1,
            solvedCount: Number(entry.solvedCount) || 0,
            timestamp: entry.timestamp || new Date().toISOString()
        };

        this.records.push(record);
        this.records.sort((a, b) => b.score - a.score);

        // Keep top 50
        if (this.records.length > 50) {
            this.records = this.records.slice(0, 50);
        }

        this.save();
        return record;
    }

    getTop(limit = 10, difficulty = null) {
        let list = this.records;
        if (difficulty) {
            list = list.filter(r => r.difficulty === difficulty);
        }
        return list.slice(0, limit);
    }

    getPersonalBest(playerName = 'Player') {
        const playerRecords = this.records.filter(r => r.playerName.toLowerCase() === playerName.toLowerCase());
        if (playerRecords.length === 0) return null;
        return playerRecords[0];
    }

    exportJSON() {
        return JSON.stringify({
            version: '1.0',
            exportedAt: new Date().toISOString(),
            leaderboard: this.records
        }, null, 2);
    }

    importJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data && Array.isArray(data.leaderboard)) {
                data.leaderboard.forEach(item => {
                    if (item.score !== undefined && item.playerName) {
                        this.records.push({
                            id: item.id || 'rec_' + Date.now(),
                            playerName: String(item.playerName),
                            score: Number(item.score),
                            difficulty: item.difficulty || 'easy',
                            maxCombo: Number(item.maxCombo) || 1,
                            solvedCount: Number(item.solvedCount) || 0,
                            timestamp: item.timestamp || new Date().toISOString()
                        });
                    }
                });
                this.records.sort((a, b) => b.score - a.score);
                this.records = this.records.slice(0, 50);
                this.save();
                return { success: true, count: this.records.length };
            }
            return { success: false, reason: 'invalid_format' };
        } catch (e) {
            return { success: false, reason: 'parse_error', message: e.message };
        }
    }

    save() {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('math_drop_leaderboard', JSON.stringify(this.records));
            }
        } catch (e) {
            // Storage quota or sandboxed
        }
    }

    load() {
        try {
            if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem('math_drop_leaderboard');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        this.records = parsed;
                    }
                }
            }
        } catch (e) {
            // Fallback
        }
    }

    clear() {
        this.records = [];
        this.save();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LeaderboardManager };
}
if (typeof window !== 'undefined') {
    window.LeaderboardManager = LeaderboardManager;
}
