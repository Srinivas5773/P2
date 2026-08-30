/* ==========================================================================
   EXTENDED 8-BIT RETRO AUDIO SYNTHESIZER
   Generates programmatic retro Web Audio sound effects: Fanfare, Combo Chimes,
   Low-Time Urgency Siren, and Achievement Unlocks.
   ========================================================================== */

class ExtendedAudioSynth {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.volume = 0.3;
    }

    initCtx() {
        if (!this.ctx && typeof window !== 'undefined') {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
    }

    setMuted(muted) {
        this.enabled = !muted;
    }

    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
    }

    playTone(freq, type = 'square', duration = 0.15, startTime = 0) {
        if (!this.enabled) return;
        this.initCtx();
        if (!this.ctx) return;

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

            gain.gain.setValueAtTime(this.volume, this.ctx.currentTime + startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(this.ctx.currentTime + startTime);
            osc.stop(this.ctx.currentTime + startTime + duration);
        } catch (e) {
            // Audio policy / suspended
        }
    }

    playComboChime(streak = 1) {
        const baseFreq = 440; // A4
        const multiplier = Math.min(3, 1 + (streak * 0.1));
        this.playTone(baseFreq * multiplier, 'sine', 0.12, 0);
        this.playTone(baseFreq * multiplier * 1.25, 'sine', 0.18, 0.08);
    }

    playVictoryFanfare() {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            this.playTone(freq, 'triangle', 0.2, i * 0.12);
        });
    }

    playWarningAlarm() {
        this.playTone(880, 'sawtooth', 0.1, 0);
        this.playTone(440, 'sawtooth', 0.15, 0.1);
    }

    playPowerupSound() {
        const tones = [330, 440, 554, 659, 880];
        tones.forEach((freq, i) => {
            this.playTone(freq, 'square', 0.08, i * 0.05);
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ExtendedAudioSynth };
}
if (typeof window !== 'undefined') {
    window.ExtendedAudioSynth = ExtendedAudioSynth;
}
