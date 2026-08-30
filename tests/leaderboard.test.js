/* ==========================================================================
   LEADERBOARD & ACHIEVEMENTS UNIT TEST SUITE
   ========================================================================== */

const { AchievementManager, ACHIEVEMENTS_DEF } = require('../src/achievements');
const { LeaderboardManager } = require('../src/leaderboard');

describe('Achievements & Leaderboard Test Suite', () => {
    test('Achievements: Initial state starts empty and detects unlocks', () => {
        const am = new AchievementManager();
        am.reset();
        expect(am.getUnlockedCount()).toBe(0);

        const unlocked = am.checkMetrics({ solvedCount: 1, combo: 1, score: 100 });
        expect(unlocked.length).toBeGreaterThanOrEqual(1);
        expect(unlocked[0].id).toBe('first_step');
        expect(am.getUnlockedCount()).toBe(1);
    });

    test('Achievements: High combo unlock trigger', () => {
        const am = new AchievementManager();
        am.reset();
        const unlocked = am.checkMetrics({ combo: 10, solvedCount: 10, score: 1200 });
        const ids = unlocked.map(a => a.id);
        expect(ids).toContain('streak_5');
        expect(ids).toContain('streak_10');
        expect(ids).toContain('score_1000');
    });

    test('Leaderboard: Add and sort records by score descending', () => {
        const lm = new LeaderboardManager();
        lm.clear();
        lm.addRecord({ playerName: 'Alice', score: 500, difficulty: 'easy' });
        lm.addRecord({ playerName: 'Bob', score: 1500, difficulty: 'medium' });
        lm.addRecord({ playerName: 'Charlie', score: 900, difficulty: 'easy' });

        const top = lm.getTop(3);
        expect(top[0].playerName).toBe('Bob');
        expect(top[0].score).toBe(1500);
        expect(top[1].playerName).toBe('Charlie');
        expect(top[2].playerName).toBe('Alice');
    });

    test('Leaderboard: Filter by difficulty', () => {
        const lm = new LeaderboardManager();
        lm.clear();
        lm.addRecord({ playerName: 'Alice', score: 500, difficulty: 'easy' });
        lm.addRecord({ playerName: 'Bob', score: 1500, difficulty: 'medium' });

        const easyOnly = lm.getTop(10, 'easy');
        expect(easyOnly.length).toBe(1);
        expect(easyOnly[0].playerName).toBe('Alice');
    });

    test('Leaderboard: Export and import valid JSON', () => {
        const lm = new LeaderboardManager();
        lm.clear();
        lm.addRecord({ playerName: 'Hero', score: 3000 });
        const json = lm.exportJSON();
        expect(json).toContain('Hero');

        const lm2 = new LeaderboardManager();
        lm2.clear();
        const importRes = lm2.importJSON(json);
        expect(importRes.success).toBe(true);
        expect(lm2.getTop(1)[0].playerName).toBe('Hero');
    });
});
