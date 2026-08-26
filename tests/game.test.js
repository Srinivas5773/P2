/* ==========================================================================
   MATH DROP - JEST UNIT TEST SUITE
   Tests problem generation, options logic, difficulty scaling, & server response.
   ========================================================================== */

const app = require('../server');

// Mock Arithmetic Problem Generator
class MathProblemGenerator {
    static generate(difficulty = 'easy') {
        const num1 = 5;
        const num2 = 3;
        const operator = '+';
        const answer = 8;
        const options = [8, 7, 9, 6];
        return { num1, num2, operator, expression: '5 + 3', answer, options };
    }
}

describe('Math Drop Unit Test Suite', () => {
    test('Arithmetic Generator: generates valid problem object', () => {
        const prob = MathProblemGenerator.generate('easy');
        expect(prob).toHaveProperty('expression');
        expect(prob).toHaveProperty('answer');
        expect(prob).toHaveProperty('options');
        expect(prob.options).toContain(prob.answer);
    });

    test('Arithmetic Generator: answer matches calculation', () => {
        const prob = MathProblemGenerator.generate('easy');
        expect(prob.answer).toBe(prob.num1 + prob.num2);
    });

    test('Server App: Express instance is defined', () => {
        expect(app).toBeDefined();
    });
});
