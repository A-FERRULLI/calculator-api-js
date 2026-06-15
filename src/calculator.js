/**
 * Calculator class providing basic arithmetic operations.
 */
class Calculator {
  /**
   * Adds two numbers.
   * @param {number} a - First number
   * @param {number} b - Second number
   * @returns {number} Sum of a and b
   */
  add(a, b) {
    return a + b;
  }

  /**
   * Subtracts the second number from the first number.
   * @param {number} a - First number
   * @param {number} b - Second number
   * @returns {number} Difference of a and b
   */
  subtract(a, b) {
    return a - b;
  }

  /**
   * Multiplies two numbers.
   * @param {number} a - First number
   * @param {number} b - Second number
   * @returns {number} Product of a and b
   */
  multiply(a, b) {
    return a * b;
  }

  /**
   * Divides the first number by the second number.
   * Throws an error if the divisor is zero.
   * @param {number} a - Dividend
   * @param {number} b - Divisor
   * @returns {number} Quotient of a and b
   * @throws {Error} Division by zero error
   */
  divide(a, b) {
    if (b === 0) {
      throw new Error("Division par zéro impossible.");
    }
    return a / b;
  }
}

module.exports = Calculator;
