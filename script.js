/**
 * CalcNeo: Premium Responsive Glassmorphic Calculator Logic
 */

class Calculator {
  constructor(formulaDisplayElement, inputDisplayElement) {
    this.formulaDisplayElement = formulaDisplayElement;
    this.inputDisplayElement = inputDisplayElement;
    this.clear();
  }

  /**
   * Resets the entire calculator state.
   */
  clear() {
    this.currentOperand = '';
    this.previousOperand = '';
    this.operation = null;
    this.shouldResetDisplay = false;
    this.hasError = false;
    this.formulaDisplayElement.innerText = '';
    this.updateDisplay();
  }

  /**
   * Deletes the last character typed.
   */
  delete() {
    if (this.hasError) return;
    
    if (this.shouldResetDisplay) {
      this.clear();
      return;
    }
    
    if (this.currentOperand === '') return;
    
    if (this.currentOperand.length === 1) {
      this.currentOperand = '';
    } else {
      this.currentOperand = this.currentOperand.slice(0, -1);
    }
    this.updateDisplay();
  }

  /**
   * Appends a number or decimal point to the current operand.
   * @param {string} number - The character to append.
   */
  appendNumber(number) {
    if (this.hasError) return;
    
    if (this.shouldResetDisplay) {
      this.currentOperand = '';
      this.formulaDisplayElement.innerText = '';
      this.shouldResetDisplay = false;
    }

    // Handle decimal constraints
    if (number === '.' && this.currentOperand.includes('.')) return;
    
    // If empty and typing '.', prepend a '0'
    if (number === '.' && this.currentOperand === '') {
      this.currentOperand = '0.';
      this.updateDisplay();
      return;
    }

    // Prevent multiple leading zeros
    if (number === '0' && this.currentOperand === '0') return;

    this.currentOperand = this.currentOperand + number;
    this.updateDisplay();
  }

  /**
   * Toggles the sign (+/-) of the current operand.
   */
  toggleSign() {
    if (this.hasError) return;
    if (this.currentOperand === '0' || this.currentOperand === '') return;

    if (this.currentOperand.startsWith('-')) {
      this.currentOperand = this.currentOperand.substring(1);
    } else {
      this.currentOperand = '-' + this.currentOperand;
    }
    this.updateDisplay();
  }

  /**
   * Converts the current operand to a percentage of 100.
   */
  percentage() {
    if (this.hasError) return;
    if (this.currentOperand === '0' || this.currentOperand === '') return;

    const parsed = parseFloat(this.currentOperand);
    if (isNaN(parsed)) return;

    const result = parsed / 100;
    this.currentOperand = this.formatResult(result);
    this.shouldResetDisplay = true;
    this.updateDisplay();
  }

  /**
   * Sets up the mathematical operation and transitions states.
   * @param {string} operation - The type of math operation.
   */
  selectOperation(operation) {
    if (this.hasError) return;

    // Allow changing the operator if user clicks multiple in sequence
    if (this.currentOperand === '') {
      if (this.previousOperand !== '') {
        this.operation = operation;
        this.updateDisplay();
      }
      return;
    }

    // If there is already an operation in progress, evaluate it first (chaining operations)
    if (this.previousOperand !== '') {
      const success = this.calculate(false);
      if (!success) return; // Keep error displayed if calculation failed
    }

    this.operation = operation;
    this.previousOperand = this.currentOperand;
    this.currentOperand = '';
    this.shouldResetDisplay = false;
    this.updateDisplay();
  }

  /**
   * Computes the result based on operands and selected operation.
   * @param {boolean} isFinalEquals - True if user clicked '=', false if chained operation.
   * @returns {boolean} - True if calculation succeeded, false otherwise.
   */
  calculate(isFinalEquals = true) {
    if (this.hasError) return false;
    
    let computation;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);

    if (isNaN(prev) || isNaN(current)) return false;

    switch (this.operation) {
      case 'add':
        computation = prev + current;
        break;
      case 'subtract':
        computation = prev - current;
        break;
      case 'multiply':
        computation = prev * current;
        break;
      case 'divide':
        if (current === 0) {
          this.hasError = true;
          this.currentOperand = 'Error: Div by 0';
          this.previousOperand = '';
          this.operation = null;
          this.updateDisplay();
          return false;
        }
        computation = prev / current;
        break;
      default:
        return false;
    }

    const formattedResult = this.formatResult(computation);

    if (isFinalEquals) {
      const opSymbol = this.getOperatorSymbol(this.operation);
      this.formulaDisplayElement.innerText = `${this.previousOperand} ${opSymbol} ${this.currentOperand} =`;
      this.currentOperand = formattedResult;
      this.previousOperand = '';
      this.operation = null;
      this.shouldResetDisplay = true;
    } else {
      this.currentOperand = formattedResult;
    }

    this.updateDisplay();
    return true;
  }

  /**
   * Formats the math result, fixing binary float overflow representation errors.
   * @param {number} number - The floating-point calculation result.
   * @returns {string} - String representation formatted precisely.
   */
  formatResult(number) {
    if (isNaN(number)) return 'Error';
    if (!isFinite(number)) return 'Error';

    // Rounding float errors (e.g. 0.1 + 0.2 -> 0.3) by parsing back via 12-digit precision.
    const result = parseFloat(number.toPrecision(12));
    
    // Automatically wraps back to JS scientific notation for extremely large/small values.
    return result.toString();
  }

  /**
   * Translates the operation name to its display symbol.
   * @param {string} op - The operator name.
   * @returns {string} - Display symbol.
   */
  getOperatorSymbol(op) {
    switch (op) {
      case 'add': return '+';
      case 'subtract': return '−';
      case 'multiply': return '×';
      case 'divide': return '÷';
      default: return '';
    }
  }

  /**
   * Updates display text nodes and manages UI horizontal scroll behavior.
   */
  updateDisplay() {
    this.inputDisplayElement.innerText = this.currentOperand;

    // Proactively scroll the input to the right so new typed characters are visible
    this.inputDisplayElement.scrollLeft = this.inputDisplayElement.scrollWidth;

    if (this.hasError) {
      this.formulaDisplayElement.innerText = '';
      return;
    }

    if (this.operation != null && this.previousOperand !== '') {
      const opSymbol = this.getOperatorSymbol(this.operation);
      this.formulaDisplayElement.innerText = `${this.previousOperand} ${opSymbol}`;
    } else if (this.previousOperand === '' && !this.formulaDisplayElement.innerText.endsWith('=')) {
      this.formulaDisplayElement.innerText = '';
    }
  }
}

// -------------------------------------------------------------
// DOM Elements Binding & Event Delegation
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const formulaDisplay = document.getElementById('formula-display');
  const inputDisplay = document.getElementById('input-display');
  const keypad = document.getElementById('calculator-keypad');

  const calculator = new Calculator(formulaDisplay, inputDisplay);

  // Use event delegation on keypad for performance and cleaner code
  keypad.addEventListener('click', (e) => {
    const target = e.target.closest('.btn');
    if (!target) return;

    handleButtonPress(target);
  });

  /**
   * Routes the clicked button to its appropriate state machine action.
   * @param {HTMLButtonElement} button - The button clicked.
   */
  function handleButtonPress(button) {
    if (button.dataset.number !== undefined) {
      calculator.appendNumber(button.dataset.number);
    } else if (button.dataset.operator !== undefined) {
      calculator.selectOperation(button.dataset.operator);
    } else if (button.dataset.action !== undefined) {
      const action = button.dataset.action;
      switch (action) {
        case 'clear':
          calculator.clear();
          break;
        case 'delete':
          calculator.delete();
          break;
        case 'percent':
          calculator.percentage();
          break;
        case 'toggle-sign':
          calculator.toggleSign();
          break;
        case 'calculate':
          calculator.calculate(true);
          break;
      }
    }
  }

  // -------------------------------------------------------------
  // Keyboard Events Mapping
  // -------------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    // If user is focused on a browser input or control, don't override keys
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      return;
    }

    let key = e.key;
    let button = null;

    // Match physical keyboard key inputs to data-attributes on HTML buttons
    if (key >= '0' && key <= '9') {
      button = keypad.querySelector(`.btn-num[data-number="${key}"]`);
    } else if (key === '.' || key === ',') {
      button = keypad.querySelector(`.btn-num[data-number="."]`);
    } else if (key === '+') {
      button = keypad.querySelector(`.btn-operator[data-operator="add"]`);
    } else if (key === '-') {
      button = keypad.querySelector(`.btn-operator[data-operator="subtract"]`);
    } else if (key === '*') {
      button = keypad.querySelector(`.btn-operator[data-operator="multiply"]`);
    } else if (key === '/') {
      button = keypad.querySelector(`.btn-operator[data-operator="divide"]`);
    } else if (key === 'Enter' || key === '=') {
      button = keypad.querySelector(`.btn-equals[data-action="calculate"]`);
    } else if (key === 'Backspace') {
      button = keypad.querySelector(`.btn-action[data-action="delete"]`);
    } else if (key === 'Escape') {
      button = keypad.querySelector(`.btn-action[data-action="clear"]`);
    } else if (key === '%') {
      button = keypad.querySelector(`.btn-action[data-action="percent"]`);
    }

    if (button) {
      e.preventDefault();
      
      // Perform action click
      button.click();
      
      // Add transient visual feedback class for keyboard interaction
      button.classList.add('pressed');
      setTimeout(() => {
        button.classList.remove('pressed');
      }, 100);
    }
  });
});
