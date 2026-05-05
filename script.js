class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error') this.clear();
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Remove leading zero unless it's for a decimal
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        if (this.currentOperand === '' && this.previousOperand !== '') {
            // Allow changing operator
            this.operation = operation;
            return;
        }
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '−':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.operation = undefined;
                    this.previousOperand = '';
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Handle floating point precision issues
        computation = Math.round(computation * 1000000000) / 1000000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    calculatePercentage() {
        if (this.currentOperand === 'Error' || this.currentOperand === '') return;
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        
        this.currentOperand = (current / 100).toString();
    }

    getDisplayNumber(number) {
        if (number === 'Error') return number;
        if (number === '') return '';
        if (number === '-') return '-';
        
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        // Add a subtle animation effect when display updates
        this.currentOperandTextElement.classList.remove('calc-pulse');
        void this.currentOperandTextElement.offsetWidth; // trigger reflow
        this.currentOperandTextElement.classList.add('calc-pulse');

        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const keys = document.querySelectorAll('.key');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Add event listeners to all keys
keys.forEach(key => {
    key.addEventListener('click', () => {
        // Find if it's a number, operator, or action
        if (key.classList.contains('number-key')) {
            calculator.appendNumber(key.dataset.number);
            calculator.updateDisplay();
        } else if (key.classList.contains('operator-key')) {
            calculator.chooseOperation(key.innerText);
            calculator.updateDisplay();
        } else if (key.classList.contains('action-key')) {
            const action = key.dataset.action;
            if (action === 'clear') {
                calculator.clear();
            } else if (action === 'delete') {
                calculator.delete();
            } else if (action === 'percent') {
                calculator.calculatePercentage();
            }
            calculator.updateDisplay();
        } else if (key.classList.contains('equals-key')) {
            calculator.compute();
            calculator.updateDisplay();
        }
    });
});

// Keyboard support
document.addEventListener('keydown', e => {
    if (e.key >= 0 && e.key <= 9 || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault(); // Prevent form submission if any
        calculator.compute();
        calculator.updateDisplay();
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    if (e.key === '+' || e.key === '-') {
        // Ensure we map standard keys to our internal representation
        const op = e.key === '-' ? '−' : '+';
        calculator.chooseOperation(op);
        calculator.updateDisplay();
    }
    if (e.key === '*' || e.key === '/') {
        const op = e.key === '*' ? '×' : '÷';
        calculator.chooseOperation(op);
        calculator.updateDisplay();
    }
    if (e.key === '%') {
        calculator.calculatePercentage();
        calculator.updateDisplay();
    }
});
