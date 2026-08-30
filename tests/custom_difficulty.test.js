/* ==========================================================================
   CUSTOM DIFFICULTY & THEMES UNIT TEST SUITE
   ========================================================================== */

const { CustomDifficultyBuilder } = require('../src/custom_difficulty');
const { ThemeManager, THEMES } = require('../src/theme_manager');

describe('Custom Difficulty & Themes Suite', () => {
    test('CustomDifficultyBuilder: Addition constraints & bounds', () => {
        const builder = new CustomDifficultyBuilder({
            allowedOperators: ['+'],
            minOperand: 10,
            maxOperand: 20
        });
        const prob = builder.generateProblem();
        expect(prob.operator).toBe('+');
        expect(prob.num1).toBeGreaterThanOrEqual(10);
        expect(prob.num1).toBeLessThanOrEqual(20);
        expect(prob.num2).toBeGreaterThanOrEqual(10);
        expect(prob.num2).toBeLessThanOrEqual(20);
        expect(prob.answer).toBe(prob.num1 + prob.num2);
        expect(prob.options).toContain(prob.answer);
    });

    test('CustomDifficultyBuilder: Clean integer division logic', () => {
        const builder = new CustomDifficultyBuilder({
            allowedOperators: ['/'],
            minOperand: 2,
            maxOperand: 12,
            integerDivisionOnly: true
        });
        for (let i = 0; i < 10; i++) {
            const prob = builder.generateProblem();
            expect(prob.operator).toBe('/');
            expect(prob.num1 % prob.num2).toBe(0);
            expect(prob.answer).toBe(prob.num1 / prob.num2);
        }
    });

    test('CustomDifficultyBuilder: Negative numbers validation', () => {
        const builder = new CustomDifficultyBuilder({
            allowedOperators: ['-'],
            minOperand: 1,
            maxOperand: 5,
            allowNegatives: false
        });
        for (let i = 0; i < 10; i++) {
            const prob = builder.generateProblem();
            expect(prob.answer).toBeGreaterThanOrEqual(0);
        }
    });

    test('ThemeManager: Theme switching and palette resolution', () => {
        const tm = new ThemeManager();
        const neon = tm.setTheme('neon_arcade');
        expect(neon.id).toBe('neon_arcade');
        expect(neon.primary).toBe(THEMES.neon_arcade.primary);

        expect(() => tm.setTheme('non_existent')).toThrow();
    });

    test('ThemeManager: High contrast accessibility theme verification', () => {
        const tm = new ThemeManager();
        const a11y = tm.setTheme('high_contrast');
        expect(a11y.bg).toBe('#000000');
        expect(a11y.primary).toBe('#ffff00');
    });
});
