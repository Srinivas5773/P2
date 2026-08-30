/* ==========================================================================
   GAMEPAD & EXTENDED AUDIO UNIT TEST SUITE
   ========================================================================== */

const { GamepadController } = require('../src/gamepad_controller');
const { ExtendedAudioSynth } = require('../src/extended_audio');

describe('Gamepad & Audio Synth Test Suite', () => {
    test('GamepadController: Keyboard event mapping to option indices', (done) => {
        const gc = new GamepadController();
        gc.on('input:select_option', (data) => {
            expect(data.index).toBe(2);
            expect(data.source).toBe('keyboard');
            done();
        });
        gc.onKeyDown({ code: 'Digit3' });
    });

    test('GamepadController: Pause toggle mapping', (done) => {
        const gc = new GamepadController();
        gc.on('input:toggle_pause', (data) => {
            expect(data.source).toBe('keyboard');
            done();
        });
        gc.onKeyDown({ code: 'Space' });
    });

    test('ExtendedAudioSynth: Volume and mute settings', () => {
        const audio = new ExtendedAudioSynth();
        audio.setVolume(0.8);
        expect(audio.volume).toBe(0.8);

        audio.setMuted(true);
        expect(audio.enabled).toBe(false);
    });

    test('ExtendedAudioSynth: Sound methods execute gracefully without throwing in Node environment', () => {
        const audio = new ExtendedAudioSynth();
        expect(() => {
            audio.playComboChime(5);
            audio.playVictoryFanfare();
            audio.playWarningAlarm();
            audio.playPowerupSound();
        }).not.toThrow();
    });
});
