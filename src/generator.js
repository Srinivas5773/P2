/* ==========================================================================
   ARITHMETIC PROBLEM GENERATOR
   Produces random math problems tailored to difficulty levels + distractors.
   ========================================================================== */

export class MathProblemGenerator {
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
