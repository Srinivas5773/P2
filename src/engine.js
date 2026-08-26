/* ==========================================================================
   MATH DROP ENGINE & GAME LOOP
   Main orchestrator: Block falling physics, collision, user inputs & rendering.
   ========================================================================== */

import { MathProblemGenerator } from './generator.js';
import { AudioEngine } from './audio.js';
import { ParticleSystem } from './particles.js';
import { StateStore } from './state.js';

class FallingBlock {
    constructor(id, problem, x, speed, color) {
        this.id = id;
        this.problem = problem; // { expression, answer, options }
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

        // Outer glow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;

        // Gradient card
        const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        grad.addColorStop(0, '#2d3748');
        grad.addColorStop(1, '#1a202c');

        ctx.fillStyle = grad;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;

        // Rounded rect block
        ctx.beginPath();
        ctx.roundRect(this.x, this.y, this.width, this.height, 12);
        ctx.fill();
        ctx.stroke();

        // Text expression
        ctx.shadowBlur = 0;
        ctx.font = 'bold 22px "Segoe UI", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.problem.expression, this.x + this.width / 2, this.y + this.height / 2);

        ctx.restore();
    }
}

export class GameEngine {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.state = new StateStore();
        this.audio = new AudioEngine();
        this.particles = new ParticleSystem();

        this.fallingBlocks = [];
        this.activeBlock = null;

        this.lastTime = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 3.0; // Seconds between spawns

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

        this.diffBtns = document.querySelectorAll('.diff-btn');

        this.updateHUD();
    }

    bindEvents() {
        // Start / Restart button
        this.startBtn.addEventListener('click', () => {
            this.modal.classList.add('hidden');
            this.state.resetGame();
            this.fallingBlocks = [];
            this.spawnBlock();
            this.answerInput.focus();
        });

        // Submit answer input
        this.submitBtn.addEventListener('click', () => this.checkInputAnswer());
        this.answerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.checkInputAnswer();
            }
        });

        // Bubble buttons click
        this.bubbleBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const val = parseInt(btn.textContent, 10);
                if (!isNaN(val)) {
                    this.verifyAnswer(val);
                }
            });
        });

        // Difficulty selectors
        this.diffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.diffBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const diff = btn.dataset.diff;
                this.state.set('difficulty', diff);

                // Adjust falling speed & spawn rate based on difficulty
                if (diff === 'easy') this.spawnInterval = 3.2;
                else if (diff === 'medium') this.spawnInterval = 2.5;
                else this.spawnInterval = 1.8;
            });
        });

        // Sound toggle
        this.soundBtn.addEventListener('click', () => {
            const current = this.state.get('soundEnabled');
            this.state.set('soundEnabled', !current);
            this.audio.enabled = !current;
            this.soundBtn.textContent = !current ? '🔊' : '🔇';
        });

        // Pause toggle
        this.pauseBtn.addEventListener('click', () => {
            if (!this.state.get('isPlaying')) return;
            const paused = this.state.get('isPaused');
            this.state.set('isPaused', !paused);
            this.pauseBtn.textContent = !paused ? '▶️' : '⏸️';
        });

        // State changes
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
            if (isGameOver) {
                this.handleGameOver();
            }
        });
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

        // Calculate random X position ensuring block stays within canvas bounds
        const canvasWidth = this.canvas.width;
        const blockWidth = 140;
        const x = Math.floor(Math.random() * (canvasWidth - blockWidth - 40)) + 20;

        // Speed scales with difficulty
        let baseSpeed = 1.2;
        if (diff === 'medium') baseSpeed = 1.8;
        if (diff === 'hard') baseSpeed = 2.5;

        const colors = ['#4cc9f0', '#06d6a0', '#ffd166', '#ff477e', '#7209b7'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        const block = new FallingBlock(Date.now(), problem, x, baseSpeed, color);
        this.fallingBlocks.push(block);

        // Update option bubbles to match lowest falling block
        this.updateOptionBubbles();
    }

    updateOptionBubbles() {
        if (this.fallingBlocks.length > 0) {
            // Target lowest block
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
        if (!isNaN(val)) {
            this.verifyAnswer(val);
        }
    }

    verifyAnswer(val) {
        if (!this.state.get('isPlaying') || this.fallingBlocks.length === 0) return;

        // Target lowest block first
        const lowestBlockIndex = 0;
        const block = this.fallingBlocks[lowestBlockIndex];

        if (block.problem.answer === val) {
            // Correct!
            const res = this.state.addCorrectAnswer();
            this.audio.playCorrect();
            if (res.combo > 3) this.audio.playCombo();

            // FX
            const centerX = block.x + block.width / 2;
            const centerY = block.y + block.height / 2;
            this.particles.createStarBurst(centerX, centerY);
            this.particles.createFloatingText(centerX, centerY - 20, `+${res.pts}! ${res.combo > 1 ? res.combo + 'x Combo!' : ''}`);

            // Remove block
            this.fallingBlocks.splice(lowestBlockIndex, 1);
            this.updateOptionBubbles();
        } else {
            // Wrong answer!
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

        // Update particles
        this.particles.update(dt);

        // Update block positions
        const canvasHeight = this.canvas.height;
        for (let i = this.fallingBlocks.length - 1; i >= 0; i--) {
            const block = this.fallingBlocks[i];
            block.update(dt);

            // Check ground collision
            if (block.y + block.height >= canvasHeight - 20) {
                // Block hit floor! Missed!
                this.audio.playWrong();
                this.particles.createFloatingText(block.x + block.width / 2, canvasHeight - 40, '💥 MISSED!', '#ff477e');
                this.state.registerMiss();
                this.fallingBlocks.splice(i, 1);
                this.updateOptionBubbles();
            }
        }

        // Spawn timer logic
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnBlock();
        }
    }

    render() {
        // Clear background
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Ground Line
        const canvasHeight = this.canvas.height;
        this.ctx.strokeStyle = '#ff477e';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(0, canvasHeight - 20);
        this.ctx.lineTo(this.canvas.width, canvasHeight - 20);
        this.ctx.stroke();

        // Draw Falling Blocks
        for (const block of this.fallingBlocks) {
            block.draw(this.ctx);
        }

        // Draw Particles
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

// Auto boot on DOM load
window.addEventListener('DOMContentLoaded', () => {
    const game = new GameEngine();
    game.start();
});
