/* ==========================================================================
   REACTIVITY & GAME STATE STORE
   Manages score, lives, streak combos, difficulty, and LocalStorage persistence.
   ========================================================================== */

export class StateStore {
    constructor() {
        this.listeners = new Map();
        this.state = {
            score: 0,
            highScore: 0,
            lives: 3,
            maxLives: 3,
            combo: 1,
            solvedCount: 0,
            bestStreak: 1,
            difficulty: 'easy', // 'easy', 'medium', 'hard'
            isPaused: false,
            isGameOver: false,
            isPlaying: false,
            soundEnabled: true
        };

        this.loadLocalData();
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

    set(key, value) {
        const oldVal = this.state[key];
        this.state[key] = value;
        if (oldVal !== value) {
            this.emit(`change:${key}`, value);
            this.emit('state:change', { key, value, oldVal });
        }
    }

    get(key) {
        return this.state[key];
    }

    resetGame() {
        this.set('score', 0);
        this.set('lives', 3);
        this.set('combo', 1);
        this.set('solvedCount', 0);
        this.set('bestStreak', 1);
        this.set('isGameOver', false);
        this.set('isPaused', false);
        this.set('isPlaying', true);
    }

    addCorrectAnswer() {
        const currentCombo = this.state.combo;
        const pts = 100 * currentCombo;
        const newScore = this.state.score + pts;

        this.set('score', newScore);
        this.set('solvedCount', this.state.solvedCount + 1);

        const newCombo = currentCombo + 1;
        this.set('combo', newCombo);

        if (newCombo > this.state.bestStreak) {
            this.set('bestStreak', newCombo);
        }

        if (newScore > this.state.highScore) {
            this.set('highScore', newScore);
            this.saveLocalData();
        }

        return { pts, combo: newCombo };
    }

    registerMiss() {
        this.set('combo', 1); // Reset combo streak
        const newLives = Math.max(0, this.state.lives - 1);
        this.set('lives', newLives);

        if (newLives <= 0) {
            this.set('isGameOver', true);
            this.set('isPlaying', false);
        }
    }

    saveLocalData() {
        try {
            const data = {
                highScore: this.state.highScore
            };
            localStorage.setItem('math_drop_game_data', JSON.stringify(data));
        } catch (e) {
            console.warn('LocalStorage save failed:', e);
        }
    }

    loadLocalData() {
        try {
            const raw = localStorage.getItem('math_drop_game_data');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed.highScore) this.state.highScore = parsed.highScore;
            }
        } catch (e) {
            console.warn('LocalStorage load failed:', e);
        }
    }
}
