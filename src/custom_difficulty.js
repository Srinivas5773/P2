/* ==========================================================================
   CUSTOM DIFFICULTY & ARITHMETIC BUILDER
   Allows custom selection of operators (+, -, *, /), number ranges, negative numbers,
   and division integer constraints.
   ========================================================================== */

class CustomDifficultyBuilder {
    constructor(config = {}) {
        this.config = {
            allowedOperators: config.allowedOperators || ['+', '-', '*', '/'],
            minOperand: config.minOperand !== undefined ? config.minOperand : 1,
            maxOperand: config.maxOperand !== undefined ? config.maxOperand : 20,
            allowNegatives: Boolean(config.allowNegatives),
            integerDivisionOnly: config.integerDivisionOnly !== undefined ? config.integerDivisionOnly : true,
            optionCount: config.optionCount || 4
        };
    }

    setAllowedOperators(operators) {
        if (!Array.isArray(operators) || operators.length === 0) {
            throw new Error('Must provide at least one valid operator.');
        }
        this.config.allowedOperators = operators;
    }

    setRange(min, max) {
        if (min > max) {
            throw new Error('Minimum operand cannot exceed maximum operand.');
        }
        this.config.minOperand = min;
        this.config.maxOperand = max;
    }

    generateProblem() {
        const ops = this.config.allowedOperators;
        const operator = ops[Math.floor(Math.random() * ops.length)];
        let num1, num2, answer;

        const min = this.config.minOperand;
        const max = this.config.maxOperand;

        if (operator === '/') {
            if (this.config.integerDivisionOnly) {
                // Generate clean divisor and quotient
                const divisor = Math.floor(Math.random() * Math.min(10, max - min + 1)) + Math.max(1, min);
                const quotient = Math.floor(Math.random() * Math.min(10, max - min + 1)) + Math.max(1, min);
                num1 = divisor * quotient;
                num2 = divisor;
                answer = quotient;
            } else {
                num1 = Math.floor(Math.random() * (max - min + 1)) + min;
                num2 = Math.floor(Math.random() * (max - min + 1)) + min;
                answer = Number((num1 / num2).toFixed(1));
            }
        } else if (operator === '*') {
            num1 = Math.floor(Math.random() * (max - min + 1)) + min;
            num2 = Math.floor(Math.random() * (max - min + 1)) + min;
            answer = num1 * num2;
        } else if (operator === '-') {
            let a = Math.floor(Math.random() * (max - min + 1)) + min;
            let b = Math.floor(Math.random() * (max - min + 1)) + min;
            if (!this.config.allowNegatives && a < b) {
                [a, b] = [b, a];
            }
            num1 = a;
            num2 = b;
            answer = num1 - num2;
        } else {
            // Default addition
            num1 = Math.floor(Math.random() * (max - min + 1)) + min;
            num2 = Math.floor(Math.random() * (max - min + 1)) + min;
            answer = num1 + num2;
        }

        const options = this.generateOptions(answer);
        const symbolMap = { '+': '+', '-': '-', '*': '×', '/': '÷' };
        const displayOp = symbolMap[operator] || operator;

        return {
            num1,
            num2,
            operator,
            displayOperator: displayOp,
            expression: `${num1} ${displayOp} ${num2}`,
            answer,
            options
        };
    }

    generateOptions(correctAnswer) {
        const count = this.config.optionCount;
        const set = new Set([correctAnswer]);
        const offsets = [-3, -2, -1, 1, 2, 3, 5, 10, -5, -10];

        while (set.size < count) {
            const offset = offsets[Math.floor(Math.random() * offsets.length)];
            const candidate = correctAnswer + offset;
            if (candidate >= 0 || this.config.allowNegatives) {
                set.add(candidate);
            } else {
                set.add(Math.abs(candidate) + 1);
            }
        }

        const arr = Array.from(set);
        // Shuffle
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CustomDifficultyBuilder };
}
if (typeof window !== 'undefined') {
    window.CustomDifficultyBuilder = CustomDifficultyBuilder;
}
