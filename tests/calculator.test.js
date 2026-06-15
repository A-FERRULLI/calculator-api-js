const Calculator = require("../src/calculator");

describe("Calculator", () => {
  let calculator;

  beforeEach(() => {
    calculator = new Calculator();
  });

  describe("add", () => {
    it.each`
      a      | b      | expected
      ${2}   | ${3}   | ${5}
      ${-5}  | ${-3}  | ${-8}
      ${-5}  | ${3}   | ${-2}
      ${7}   | ${0}   | ${7}
    `("should return $expected when adding $a and $b", ({ a, b, expected }) => {
      expect(calculator.add(a, b)).toBe(expected);
    });

    it("should closely match 0.3 when adding 0.1 and 0.2", () => {
      expect(calculator.add(0.1, 0.2)).toBeCloseTo(0.3);
    });
  });

  describe("subtract", () => {
    it.each`
      a      | b      | expected
      ${10}  | ${4}   | ${6}
      ${3}   | ${10}  | ${-7}
      ${5}   | ${0}   | ${5}
      ${-5}  | ${-3}  | ${-2}
    `("should return $expected when subtracting $b from $a", ({ a, b, expected }) => {
      expect(calculator.subtract(a, b)).toBe(expected);
    });

    it("should closely match 0.2 when subtracting 0.1 from 0.3", () => {
      expect(calculator.subtract(0.3, 0.1)).toBeCloseTo(0.2);
    });
  });

  describe("multiply", () => {
    it.each`
      a      | b      | expected
      ${6}   | ${7}   | ${42}
      ${0}   | ${999} | ${0}
      ${-3}  | ${-4}  | ${12}
      ${3}   | ${-4}  | ${-12}
    `("should return $expected when multiplying $a by $b", ({ a, b, expected }) => {
      expect(calculator.multiply(a, b)).toBe(expected);
    });

    it("should closely match 0.02 when multiplying 0.1 and 0.2", () => {
      expect(calculator.multiply(0.1, 0.2)).toBeCloseTo(0.02);
    });
  });

  describe("divide", () => {
    it.each`
      a      | b      | expected
      ${20}  | ${5}   | ${4}
      ${0}   | ${5}   | ${0}
      ${-10} | ${-2}  | ${5}
      ${-7}  | ${2}   | ${-3.5}
    `("should return $expected when dividing $a by $b", ({ a, b, expected }) => {
      expect(calculator.divide(a, b)).toBe(expected);
    });

    it("should closely match 3.333 when dividing 10 by 3", () => {
      expect(calculator.divide(10, 3)).toBeCloseTo(3.333, 3);
    });

    it("should throw an error when dividing by zero", () => {
      expect(() => calculator.divide(10, 0)).toThrow("Division par zéro impossible.");
    });
  });

  describe("JavaScript coercion behavior", () => {
    it("should coerce null to 0 when adding: add(null, 2) => 2", () => {
      expect(calculator.add(null, 2)).toBe(2);
    });

    it("should yield NaN when subtracting from undefined: subtract(undefined, 5) => NaN", () => {
      expect(calculator.subtract(undefined, 5)).toBeNaN();
    });

    it("should yield NaN when multiplying a non-numeric string: multiply('abc', 3) => NaN", () => {
      expect(calculator.multiply("abc", 3)).toBeNaN();
    });

    it("should propagate NaN when dividing NaN: divide(NaN, 5) => NaN", () => {
      expect(calculator.divide(NaN, 5)).toBeNaN();
    });
  });
});
