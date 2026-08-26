/* ==========================================================================
   MATH DROP - BUNDLED GAME ENGINE
   Native self-contained JavaScript engine compatible with file:// protocol.
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. ARITHMETIC PROBLEM GENERATOR
// Includes +, -, ×, ÷ balanced across all difficulty modes!
// --------------------------------------------------------------------------
class MathProblemGenerator {
    static generate(difficulty = 'easy') {
        let num1, num2, operator, answer;

        if (difficulty === 'easy') {
            const ops = ['+', '-', '×', '÷'];
            operator = ops[Math.floor(Math.random() * ops.length)];

            if (operator === '+') {
                num1 = Math.floor(Math.random() * 9) + 1;
                num2 = Math.floor(Math.random() * 9) + 1;
                answer = num1 + num2;
            } else if (operator === '-') {
                num1 = Math.floor(Math.random() * 9) + 2;
                num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
                answer = num1 - num2;
            } else if (operator === '×') {
                num1 = Math.floor(Math.random() * 5) + 1;
                num2 = Math.floor(Math.random() * 5) + 1;
                answer = num1 * num2;
            } else {
                const divisor = Math.floor(Math.random() * 4) + 1;
                answer = Math.floor(Math.random() * 5) + 1;
                num1 = divisor * answer;
                num2 = divisor;
            }
        } else if (difficulty === 'medium') {
            const ops = ['+', '-', '×', '÷'];
            operator = ops[Math.floor(Math.random() * ops.length)];

            if (operator === '+') {
                num1 = Math.floor(Math.random() * 25) + 5;
                num2 = Math.floor(Math.random() * 25) + 5;
                answer = num1 + num2;
            } else if (operator === '-') {
                num1 = Math.floor(Math.random() * 40) + 10;
                num2 = Math.floor(Math.random() * (num1 - 5)) + 5;
                answer = num1 - num2;
            } else if (operator === '×') {
                num1 = Math.floor(Math.random() * 8) + 2;
                num2 = Math.floor(Math.random() * 8) + 2;
                answer = num1 * num2;
            } else {
                const divisor = Math.floor(Math.random() * 6) + 2;
                answer = Math.floor(Math.random() * 8) + 2;
                num1 = divisor * answer;
                num2 = divisor;
            }
        } else {
            const ops = ['+', '-', '×', '÷'];
            operator = ops[Math.floor(Math.random() * ops.length)];

            if (operator === '+') {
                num1 = Math.floor(Math.random() * 50) + 10;
                num2 = Math.floor(Math.random() * 50) + 10;
                answer = num1 + num2;
            } else if (operator === '-') {
                num1 = Math.floor(Math.random() * 80) + 20;
                num2 = Math.floor(Math.random() * (num1 - 10)) + 10;
                answer = num1 - num2;
            } else if (operator === '×') {
                num1 = Math.floor(Math.random() * 12) + 2;
                num2 = Math.floor(Math.random() * 12) + 2;
                answer = num1 * num2;
            } else {
                const divisor = Math.floor(Math.random() * 9) + 2;
                answer = Math.floor(Math.random() * 12) + 2;
                num1 = divisor * answer;
                num2 = divisor;
            }
        }

        const expression = `${num1} ${operator} ${num2}`;
        const options = this.generateOptions(answer);

        return { num1, num2, operator, expression, answer, options };
    }

    static generateOptions(correctAnswer) {
        const optionsSet = new Set([correctAnswer]);
        while (optionsSet.size < 4) {
            const offset = (Math.floor(Math.random() * 5) + 1) * (Math.random() < 0.5 ? 1 : -1);
            const distractor = Math.max(0, correctAnswer + offset);
            optionsSet.add(distractor);
        }
        return Array.from(optionsSet).sort(() => Math.random() - 0.5);
    }
}

// --------------------------------------------------------------------------
// 2. WEB AUDIO API SYNTHESIZER
// --------------------------------------------------------------------------
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playCorrect() {
        if (!this.enabled) return;
        this.init();
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.06);
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime + idx * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.06 + 0.15);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(this.ctx.currentTime + idx * 0.06);
            osc.stop(this.ctx.currentTime + idx * 0.06 + 0.15);
        });
    }

    playWrong() {
        if (!this.enabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    playCombo() {
        if (!this.enabled) return;
        this.init();
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.07);
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime + idx * 0.07);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.07 + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(this.ctx.currentTime + idx * 0.07);
            osc.stop(this.ctx.currentTime + idx * 0.07 + 0.2);
        });
    }

    playGameOver() {
        if (!this.enabled) return;
        this.init();
        const notes = [400, 350, 300, 250];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.12);
            gain.gain.setValueAtTime(0.4, this.ctx.currentTime + idx * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.12 + 0.25);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(this.ctx.currentTime + idx * 0.12);
            osc.stop(this.ctx.currentTime + idx * 0.12 + 0.25);
        });
    }
}

// --------------------------------------------------------------------------
// 3. PARTICLE & CELEBRATION FX ENGINE
// --------------------------------------------------------------------------
class Particle {
    constructor(x, y, vx, vy, color, size, life, text = '') {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.maxLife = life;
        this.life = life;
        this.text = text;
        this.alpha = 1.0;
    }

    update(dt) {
        this.x += this.vx * dt * 60;
        this.y += this.vy * dt * 60;
        this.life -= dt;
        this.alpha = Math.max(0, this.life / this.maxLife);
        if (this.text) this.vy -= 0.04 * dt * 60;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        if (this.text) {
            ctx.font = 'bold 20px "Segoe UI", sans-serif';
            ctx.fillStyle = this.color;
            ctx.shadowColor = '#000';
            ctx.shadowBlur = 6;
            ctx.fillText(this.text, this.x, this.y);
        } else {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update(dt);
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }

    draw(ctx) {
        for (const p of this.particles) p.draw(ctx);
    }

    createStarBurst(x, y, count = 25) {
        const colors = ['#ffd166', '#4cc9f0', '#06d6a0', '#ff477e'];
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 4.5;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = 3 + Math.random() * 4;
            this.particles.push(new Particle(x, y, vx, vy, color, size, 0.5 + Math.random() * 0.4));
        }
    }

    createFloatingText(x, y, text, color = '#ffd166') {
        const vx = (Math.random() - 0.5) * 0.8;
        const vy = -1.8;
        this.particles.push(new Particle(x, y, vx, vy, color, 18, 0.9, text));
    }
}

// --------------------------------------------------------------------------
// 4. GAME STATE STORE
// --------------------------------------------------------------------------
class StateStore {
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
            difficulty: 'easy',
            isPaused: false,
            isGameOver: false,
            isPlaying: false,
            soundEnabled: true
        };
        this.loadLocalData();
    }

    on(event, callback) {
        if (!this.listeners.has(event)) this.listeners.set(event, []);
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
        if (newCombo > this.state.bestStreak) this.set('bestStreak', newCombo);
        if (newScore > this.state.highScore) {
            this.set('highScore', newScore);
            this.saveLocalData();
        }
        return { pts, combo: newCombo };
    }

    registerMiss() {
        this.set('combo', 1);
        const newLives = Math.max(0, this.state.lives - 1);
        this.set('lives', newLives);
        if (newLives <= 0) {
            this.set('isGameOver', true);
            this.set('isPlaying', false);
        }
    }

    saveLocalData() {
        try {
            localStorage.setItem('math_drop_game_data', JSON.stringify({ highScore: this.state.highScore }));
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

// --------------------------------------------------------------------------
// 5. FALLING BLOCK ENTITY
// --------------------------------------------------------------------------
class FallingBlock {
    constructor(id, problem, x, speed, color) {
        this.id = id;
        this.problem = problem;
        this.x = x;
        this.y = -50;
        this.width = 140;
        this.height = 55;
        this.speed = speed;
        this.color = color;
    }

    update(dt) {
        this.y += this.speed * dt * 60;
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;

        const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        grad.addColorStop(0, '#2d3748');
        grad.addColorStop(1, '#1a202c');

        ctx.fillStyle = grad;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;

        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(this.x, this.y, this.width, this.height, 12);
        } else {
            ctx.rect(this.x, this.y, this.width, this.height);
        }
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.font = 'bold 22px "Segoe UI", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.problem.expression, this.x + this.width / 2, this.y + this.height / 2);

        ctx.restore();
    }
}

// --------------------------------------------------------------------------
// 6. MAIN GAME ENGINE
// --------------------------------------------------------------------------
class GameEngine {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.state = new StateStore();
        this.audio = new AudioEngine();
        this.particles = new ParticleSystem();

        this.fallingBlocks = [];
        this.lastTime = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 3.0;

        this.initDOM();
        this.bindEvents();
    }

    initDOM() {
        this.scoreVal = document.getElementById('score-val');
        this.comboVal = document.getElementById('combo-val');
        this.highscoreVal = document.getElementById('highscore-val');
        this.livesContainer = document.getElementById('lives-container');

        this.answerInput = document.getElementById('answer-input');
        this.submitBtn = document.getElementById('submit-btn');

        this.bubbleBtns = [
            document.getElementById('bubble-0'),
            document.getElementById('bubble-1'),
            document.getElementById('bubble-2'),
            document.getElementById('bubble-3')
        ];

        this.modal = document.getElementById('game-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.modalDesc = document.getElementById('modal-desc');
        this.modalStats = document.getElementById('modal-stats');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.soundBtn = document.getElementById('sound-btn');

        this.headerDiffBtns = document.querySelectorAll('#difficulty-selector .diff-btn');
        this.modalDiffBtns = document.querySelectorAll('.modal-mode-btn');

        this.highscoreVal.textContent = this.state.get('highScore');
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => {
            this.modal.classList.add('hidden');
            this.state.resetGame();
            this.fallingBlocks = [];
            this.spawnBlock();
            this.answerInput.focus();
        });

        this.submitBtn.addEventListener('click', () => this.checkInputAnswer());
        this.answerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.checkInputAnswer();
        });

        this.bubbleBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const val = parseInt(btn.textContent, 10);
                if (!isNaN(val)) this.verifyAnswer(val);
            });
        });

        // Header Difficulty Buttons
        this.headerDiffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectMode(btn.dataset.diff);
            });
        });

        // Start Modal Difficulty Buttons
        this.modalDiffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectMode(btn.dataset.diff);
            });
        });

        this.soundBtn.addEventListener('click', () => {
            const current = this.state.get('soundEnabled');
            this.state.set('soundEnabled', !current);
            this.audio.enabled = !current;
            this.soundBtn.textContent = !current ? '🔊' : '🔇';
        });

        this.pauseBtn.addEventListener('click', () => {
            if (!this.state.get('isPlaying')) return;
            const paused = this.state.get('isPaused');
            this.state.set('isPaused', !paused);
            this.pauseBtn.textContent = !paused ? '▶️' : '⏸️';
        });

        this.state.on('change:score', (score) => {
            this.scoreVal.textContent = score;
        });

        this.state.on('change:combo', (combo) => {
            this.comboVal.textContent = `${combo}x`;
        });

        this.state.on('change:highScore', (highScore) => {
            this.highscoreVal.textContent = highScore;
        });

        this.state.on('change:lives', (lives) => {
            this.renderLives(lives);
        });

        this.state.on('change:isGameOver', (isGameOver) => {
            if (isGameOver) this.handleGameOver();
        });
    }

    selectMode(diff) {
        this.state.set('difficulty', diff);

        // Sync Header Buttons
        this.headerDiffBtns.forEach(b => {
            b.classList.toggle('active', b.dataset.diff === diff);
        });

        // Sync Modal Buttons
        this.modalDiffBtns.forEach(b => {
            b.classList.toggle('active', b.dataset.diff === diff);
        });

        // Speed & Spawn Timing per Mode
        if (diff === 'easy') this.spawnInterval = 3.2;
        else if (diff === 'medium') this.spawnInterval = 2.5;
        else this.spawnInterval = 1.8;

        this.audio.playCorrect();
    }

    renderLives(lives) {
        this.livesContainer.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const heart = document.createElement('span');
            heart.className = 'heart';
            heart.textContent = i < lives ? '❤️' : '🖤';
            this.livesContainer.appendChild(heart);
        }
    }

    spawnBlock() {
        const diff = this.state.get('difficulty');
        const problem = MathProblemGenerator.generate(diff);

        const canvasWidth = this.canvas.width;
        const blockWidth = 140;
        const x = Math.floor(Math.random() * (canvasWidth - blockWidth - 40)) + 20;

        let baseSpeed = 1.2;
        if (diff === 'medium') baseSpeed = 1.8;
        if (diff === 'hard') baseSpeed = 2.5;

        const colors = ['#4cc9f0', '#06d6a0', '#ffd166', '#ff477e', '#7209b7'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        const block = new FallingBlock(Date.now(), problem, x, baseSpeed, color);
        this.fallingBlocks.push(block);

        this.updateOptionBubbles();
    }

    updateOptionBubbles() {
        if (this.fallingBlocks.length > 0) {
            const target = this.fallingBlocks[0];
            const opts = target.problem.options;
            this.bubbleBtns.forEach((btn, idx) => {
                btn.textContent = opts[idx];
            });
        } else {
            this.bubbleBtns.forEach((btn) => {
                btn.textContent = '?';
            });
        }
    }

    checkInputAnswer() {
        const val = parseInt(this.answerInput.value.trim(), 10);
        this.answerInput.value = '';
        if (!isNaN(val)) this.verifyAnswer(val);
    }

    verifyAnswer(val) {
        if (!this.state.get('isPlaying') || this.fallingBlocks.length === 0) return;

        const block = this.fallingBlocks[0];

        if (block.problem.answer === val) {
            const res = this.state.addCorrectAnswer();
            this.audio.playCorrect();
            if (res.combo > 3) this.audio.playCombo();

            const centerX = block.x + block.width / 2;
            const centerY = block.y + block.height / 2;
            this.particles.createStarBurst(centerX, centerY);
            this.particles.createFloatingText(centerX, centerY - 20, `+${res.pts}! ${res.combo > 1 ? res.combo + 'x Combo!' : ''}`);

            this.fallingBlocks.splice(0, 1);
            this.updateOptionBubbles();
        } else {
            this.audio.playWrong();
            this.particles.createFloatingText(block.x + block.width / 2, block.y, '❌ WRONG!', '#ff477e');
        }
    }

    handleGameOver() {
        this.audio.playGameOver();

        document.getElementById('final-score').textContent = this.state.get('score');
        document.getElementById('final-streak').textContent = `${this.state.get('bestStreak')}x`;
        document.getElementById('final-solved').textContent = this.state.get('solvedCount');

        this.modalTitle.textContent = '💔 GAME OVER!';
        this.modalDesc.textContent = 'Great effort! Keep practicing your quick math skills to break your high score!';
        this.modalStats.classList.remove('hidden');
        this.startBtn.textContent = '🔄 PLAY AGAIN';
        this.modal.classList.remove('hidden');
    }

    update(dt) {
        if (!this.state.get('isPlaying') || this.state.get('isPaused')) return;

        this.particles.update(dt);

        const canvasHeight = this.canvas.height;
        for (let i = this.fallingBlocks.length - 1; i >= 0; i--) {
            const block = this.fallingBlocks[i];
            block.update(dt);

            if (block.y + block.height >= canvasHeight - 20) {
                this.audio.playWrong();
                this.particles.createFloatingText(block.x + block.width / 2, canvasHeight - 40, '💥 MISSED!', '#ff477e');
                this.state.registerMiss();
                this.fallingBlocks.splice(i, 1);
                this.updateOptionBubbles();
            }
        }

        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnBlock();
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const canvasHeight = this.canvas.height;
        this.ctx.strokeStyle = '#ff477e';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(0, canvasHeight - 20);
        this.ctx.lineTo(this.canvas.width, canvasHeight - 20);
        this.ctx.stroke();

        for (const block of this.fallingBlocks) {
            block.draw(this.ctx);
        }

        this.particles.draw(this.ctx);
    }

    start() {
        const loop = (timestamp) => {
            const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
            this.lastTime = timestamp;
            this.update(dt);
            this.render();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const game = new GameEngine();
    game.start();
});
