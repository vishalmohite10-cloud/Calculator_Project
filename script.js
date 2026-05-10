class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        
        this.memFlag = document.getElementById('mem-flag');
        this.gtFlag = document.getElementById('gt-flag');
        
        this.memory = 0;
        this.grandTotal = 0;
        this.stack = []; // For parentheses
        this.shouldResetScreen = false;
        
        this.history = [];
        this.historyList = document.getElementById('history-list');
        
        this.clear();
        this.updateMemoryFlags();
        this.updateHistoryUI();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.stack = [];
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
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
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
        }
        
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        if (this.currentOperand === '0' && number !== '.') {
            if (number === '00') {
                this.currentOperand = '0'; 
            } else {
                this.currentOperand = number.toString();
            }
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        
        if (this.currentOperand === '' && this.previousOperand !== '') {
            this.operation = operation;
            return;
        }
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute(false);
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute(isEquals = false) {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+': computation = prev + current; break;
            case '−': computation = prev - current; break;
            case '×': computation = prev * current; break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.operation = undefined;
                    this.previousOperand = '';
                    this.shouldResetScreen = true;
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        computation = Math.round(computation * 1000000000) / 1000000000;
        
        if (isEquals) {
            this.grandTotal += computation;
            this.updateMemoryFlags();
            this.addToHistory(`${this.getDisplayNumber(prev)} ${this.operation} ${this.getDisplayNumber(current)}`, this.getDisplayNumber(computation));
        }
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    computeUnary(action) {
        if (action === 'pi') {
            let piVal = Math.round(Math.PI * 1000000000) / 1000000000;
            this.currentOperand = piVal.toString();
            this.shouldResetScreen = true;
            return;
        }

        if (this.currentOperand === 'Error' || this.currentOperand === '') return;
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        let result;
        let expressionStr = `${action}(${this.getDisplayNumber(current)})`;
        switch (action) {
            case 'sin': result = Math.sin(current * Math.PI / 180); break;
            case 'cos': result = Math.cos(current * Math.PI / 180); break;
            case 'tan': result = Math.tan(current * Math.PI / 180); break;
            case 'log': 
                if (current <= 0) { this.currentOperand = 'Error'; return; }
                result = Math.log10(current); 
                break;
            case 'sqrt': 
                if (current < 0) { this.currentOperand = 'Error'; return; }
                result = Math.sqrt(current); 
                expressionStr = `√(${this.getDisplayNumber(current)})`;
                break;
            case 'square': 
                result = current * current; 
                expressionStr = `${this.getDisplayNumber(current)}²`;
                break;
            case 'percent': 
                result = current / 100; 
                expressionStr = `${this.getDisplayNumber(current)}%`;
                break;
            case 'sign': 
                result = -current; 
                expressionStr = `-(${this.getDisplayNumber(current)})`;
                break;
        }
        
        if (this.currentOperand !== 'Error') {
            result = Math.round(result * 1000000000) / 1000000000;
            this.addToHistory(expressionStr, this.getDisplayNumber(result));
            this.currentOperand = result.toString();
            this.shouldResetScreen = true;
        }
    }

    handleMemory(action) {
        if (this.currentOperand === 'Error' || this.currentOperand === '') return;
        const current = parseFloat(this.currentOperand);
        
        switch(action) {
            case 'mc': 
                this.memory = 0; 
                break;
            case 'mr': 
                this.currentOperand = this.memory.toString(); 
                this.shouldResetScreen = true;
                break;
            case 'm-plus': 
                if (!isNaN(current)) this.memory += current; 
                this.shouldResetScreen = true;
                break;
            case 'm-minus': 
                if (!isNaN(current)) this.memory -= current; 
                this.shouldResetScreen = true;
                break;
            case 'gt':
                if (this.grandTotal !== 0) {
                    this.currentOperand = this.grandTotal.toString();
                    this.shouldResetScreen = true;
                }
                break;
        }
        this.updateMemoryFlags();
    }

    openParen() {
        this.stack.push({
            previousOperand: this.previousOperand,
            operation: this.operation
        });
        this.previousOperand = '';
        this.operation = undefined;
        this.currentOperand = '0';
    }

    closeParen() {
        if (this.stack.length === 0) return;
        if (this.previousOperand !== '') this.compute(false);
        
        const state = this.stack.pop();
        this.previousOperand = state.previousOperand;
        this.operation = state.operation;
    }

    updateMemoryFlags() {
        if (this.memFlag && this.gtFlag) {
            if (this.memory !== 0) this.memFlag.classList.remove('hidden');
            else this.memFlag.classList.add('hidden');
            
            if (this.grandTotal !== 0) this.gtFlag.classList.remove('hidden');
            else this.gtFlag.classList.add('hidden');
        }
    }

    addToHistory(expression, result) {
        this.history.push(`${expression} = ${result}`);
        if (this.history.length > 5) {
            this.history.shift(); // keep only last 5
        }
        this.updateHistoryUI();
    }

    updateHistoryUI() {
        if (!this.historyList) return;
        
        this.historyList.innerHTML = '';
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<li class="empty-history">No calculations yet</li>';
            return;
        }
        
        // Reverse array to show newest on top
        [...this.history].reverse().forEach(item => {
            const li = document.createElement('li');
            li.innerText = item;
            this.historyList.appendChild(li);
        });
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
        this.currentOperandTextElement.classList.remove('calc-pulse');
        void this.currentOperandTextElement.offsetWidth;
        this.currentOperandTextElement.classList.add('calc-pulse');

        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
        
        // Indicate stack depth visually
        if (this.stack.length > 0) {
            this.previousOperandTextElement.innerText = `( `.repeat(this.stack.length) + this.previousOperandTextElement.innerText;
        }
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const keys = document.querySelectorAll('.key');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

keys.forEach(key => {
    key.addEventListener('click', () => {
        if (key.classList.contains('number-key')) {
            calculator.appendNumber(key.dataset.number);
        } else if (key.classList.contains('operator-key')) {
            calculator.chooseOperation(key.innerText);
        } else if (key.classList.contains('action-key')) {
            const action = key.dataset.action;
            if (action === 'clear') calculator.clear();
            else if (action === 'delete') calculator.delete();
            else if (action === 'percent') calculator.computeUnary('percent');
        } else if (key.classList.contains('equals-key')) {
            calculator.compute(true);
        } else if (key.classList.contains('memory-key')) {
            calculator.handleMemory(key.dataset.action);
        } else if (key.classList.contains('sci-key')) {
            const action = key.dataset.action;
            if (action === 'open-paren') calculator.openParen();
            else if (action === 'close-paren') calculator.closeParen();
            else calculator.computeUnary(action);
        }
        calculator.updateDisplay();
    });
});

document.addEventListener('keydown', e => {
    if ((e.key >= 0 && e.key <= 9) || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        calculator.compute(true);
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
        calculator.computeUnary('percent');
        calculator.updateDisplay();
    }
    if (e.key === '(') {
        calculator.openParen();
        calculator.updateDisplay();
    }
    if (e.key === ')') {
        calculator.closeParen();
        calculator.updateDisplay();
    }
});

// Mobile Menu Modal Logic
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenuModal = document.getElementById('mobile-menu-modal');
const closeMenuBtn = document.getElementById('close-menu-btn');
const modalContent = document.getElementById('modal-content');

if (mobileMenuBtn && mobileMenuModal && closeMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        modalContent.innerHTML = '';
        
        const historySection = document.querySelector('.history-section');
        const tipsSection = document.querySelector('.tips-section');
        
        if (historySection) {
            const hWrap = document.createElement('div');
            hWrap.className = 'side-panel';
            hWrap.style.display = 'flex';
            hWrap.style.minWidth = 'unset';
            hWrap.style.maxWidth = '100%';
            hWrap.appendChild(historySection.cloneNode(true));
            modalContent.appendChild(hWrap);
        }
        
        if (tipsSection) {
            const tWrap = document.createElement('div');
            tWrap.className = 'side-panel';
            tWrap.style.display = 'flex';
            tWrap.style.minWidth = 'unset';
            tWrap.style.maxWidth = '100%';
            tWrap.appendChild(tipsSection.cloneNode(true));
            modalContent.appendChild(tWrap);
        }
        
        mobileMenuModal.classList.remove('hidden');
    });
    
    closeMenuBtn.addEventListener('click', () => {
        mobileMenuModal.classList.add('hidden');
    });
}

// Theme Toggle Logic
const themeBtn = document.getElementById('theme-btn');
const savedTheme = localStorage.getItem('procalc-theme');

if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    if (themeBtn) themeBtn.innerText = '🌙';
}

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        
        if (isLight) {
            themeBtn.innerText = '🌙';
            themeBtn.title = 'Toggle Dark Theme';
            localStorage.setItem('procalc-theme', 'light');
        } else {
            themeBtn.innerText = '☀️';
            themeBtn.title = 'Toggle Light Theme';
            localStorage.setItem('procalc-theme', 'dark');
        }
    });
}

// Sci Toggle Logic for Mobile
const toggleSciBtn = document.getElementById('toggle-sci-btn');
const calculatorEl = document.querySelector('.calculator');

if (toggleSciBtn && calculatorEl) {
    toggleSciBtn.addEventListener('click', () => {
        calculatorEl.classList.toggle('show-sci');
        toggleSciBtn.classList.toggle('active');
    });
}

// Mobile Viewport Height Fix for all browsers
function setMobileHeight() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
window.addEventListener('resize', setMobileHeight);
window.addEventListener('orientationchange', setMobileHeight);
setMobileHeight();
