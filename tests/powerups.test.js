/* ==========================================================================
   POWER-UP & COMBO SURGE UNIT TEST SUITE
   ========================================================================== */

const { PowerupManager } = require('../src/powerups');

describe('PowerupManager Test Suite', () => {
    let pm;

    beforeEach(() => {
        pm = new PowerupManager();
    });

    test('Initial inventory charges and state', () => {
        const inv = pm.getInventory();
        expect(inv.freeze.count).toBe(1);
        expect(inv.nuke.count).toBe(1);
        expect(inv.multiplier.count).toBe(2);
        expect(inv.shield.count).toBe(1);
        expect(pm.isFreezeActive()).toBe(false);
        expect(pm.getMultiplier()).toBe(1);
    });

    test('Freeze activation and duration check', () => {
        const now = 100000;
        const res = pm.activate('freeze', now);
        expect(res.success).toBe(true);
        expect(pm.isFreezeActive(now + 2000)).toBe(true);
        expect(pm.isFreezeActive(now + 6000)).toBe(false);
    });

    test('Multiplier activation and expiry', () => {
        const now = 100000;
        const res = pm.activate('multiplier', now);
        expect(res.success).toBe(true);
        expect(pm.getMultiplier(now + 4000)).toBe(2);
        expect(pm.getMultiplier(now + 9000)).toBe(1);
    });

    test('Shield consumption on error', () => {
        pm.activate('shield');
        expect(pm.consumeShield()).toBe(true);
        expect(pm.consumeShield()).toBe(false); // Second hit not shielded
    });

    test('Cooldown prevention prevents rapid usage', () => {
        const now = 100000;
        pm.addCharge('nuke', 2);
        pm.activate('nuke', now);
        const secondAttempt = pm.activate('nuke', now + 1000);
        expect(secondAttempt.success).toBe(false);
        expect(secondAttempt.reason).toBe('on_cooldown');
    });

    test('Reset restores default state', () => {
        pm.activate('freeze');
        pm.reset();
        expect(pm.getInventory('freeze').count).toBe(1);
        expect(pm.isFreezeActive()).toBe(false);
    });
});
