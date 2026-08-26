/* ==========================================================================
   PARTICLE & CELEBRATION FX ENGINE
   Renders star particles, explosion debris, and floating score multipliers.
   ========================================================================== */

export class Particle {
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

        if (this.text) {
            this.vy -= 0.04 * dt * 60; // Float upwards
        }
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

export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update(dt);
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            p.draw(ctx);
        }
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
