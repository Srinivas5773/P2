/* ==========================================================================
   ACHIEVEMENTS & BADGES SYSTEM
   Tracks game milestones, unlockable badges, player progress, and notifications.
   ========================================================================== */

const ACHIEVEMENTS_DEF = [
    { id: 'first_step', title: 'First Drop', desc: 'Solve your very first math problem', icon: '🌱', threshold: 1, type: 'solved' },
    { id: 'streak_5', title: 'Combo Novice', desc: 'Reach a combo streak of 5', icon: '🔥', threshold: 5, type: 'combo' },
    { id: 'streak_10', title: 'Math Blaze', desc: 'Reach a combo streak of 10', icon: '⚡', threshold: 10, type: 'combo' },
    { id: 'century_club', title: 'Century Solver', desc: 'Solve 100 total math problems', icon: '💯', threshold: 100, type: 'solved' },
    { id: 'score_1000', title: 'High Scorer', desc: 'Score over 1,000 points in one run', icon: '🏆', threshold: 1000, type: 'score' },
    { id: 'score_5000', title: 'Grandmaster', desc: 'Score over 5,000 points in one run', icon: '👑', threshold: 5000, type: 'score' },
    { id: 'speed_demon', title: 'Speed Demon', desc: 'Solve a problem in under 1.5 seconds', icon: '⏱️', threshold: 1500, type: 'speed' },
    { id: 'hard_mode_survivor', title: 'Pro Survivor', desc: 'Score 1,000+ points on Hard Mode', icon: '🛡️', threshold: 1000, type: 'hard_score' }
];

class AchievementManager {
    constructor() {
        this.unlocked = new Set();
        this.listeners = new Map();
        this.load();
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(cb => cb(data));
        }
    }

    getAll() {
        return ACHIEVEMENTS_DEF.map(ach => ({
            ...ach,
            isUnlocked: this.unlocked.has(ach.id)
        }));
    }

    getUnlockedCount() {
        return this.unlocked.size;
    }

    checkMetrics(metrics) {
        const newlyUnlocked = [];

        ACHIEVEMENTS_DEF.forEach(ach => {
            if (this.unlocked.has(ach.id)) return;

            let conditionMet = false;
            if (ach.type === 'solved' && (metrics.solvedCount || 0) >= ach.threshold) {
                conditionMet = true;
            } else if (ach.type === 'combo' && (metrics.combo || 0) >= ach.threshold) {
                conditionMet = true;
            } else if (ach.type === 'score' && (metrics.score || 0) >= ach.threshold) {
                conditionMet = true;
            } else if (ach.type === 'speed' && (metrics.solveTimeMs || 99999) <= ach.threshold) {
                conditionMet = true;
            } else if (ach.type === 'hard_score' && metrics.difficulty === 'hard' && (metrics.score || 0) >= ach.threshold) {
                conditionMet = true;
            }

            if (conditionMet) {
                this.unlocked.add(ach.id);
                newlyUnlocked.push(ach);
                this.emit('achievement:unlocked', ach);
            }
        });

        if (newlyUnlocked.length > 0) {
            this.save();
        }

        return newlyUnlocked;
    }

    save() {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('math_drop_achievements', JSON.stringify(Array.from(this.unlocked)));
            }
        } catch (e) {
            // Storage quota or sandboxed
        }
    }

    load() {
        try {
            if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem('math_drop_achievements');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        this.unlocked = new Set(parsed);
                    }
                }
            }
        } catch (e) {
            // Silently fallback
        }
    }

    reset() {
        this.unlocked.clear();
        this.save();
        this.emit('achievements:reset');
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AchievementManager, ACHIEVEMENTS_DEF };
}
if (typeof window !== 'undefined') {
    window.AchievementManager = AchievementManager;
}
