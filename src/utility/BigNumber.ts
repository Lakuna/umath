import greatestCommonDivisor from "../algorithms/greatestCommonDivisor.js";

/**
 * Types that can be converted to `bigint`s.
 * @public
 */
export type BigIntLike = Parameters<BigIntConstructor>[0];

/**
 * Types that can be converted to `BigNumber`s.
 * @public
 */
export type BigNumberLike = BigIntLike | BigNumber;

/**
 * A number with no maximum precise size.
 * @public
 */
export default class BigNumber {
	/** The denominator of this fraction. */
	public readonly denominator: bigint;

	/** The numerator of this fraction. */
	public readonly numerator: bigint;

	/**
	 * Create a number.
	 * @param numerator - The numerator of the number.
	 * @param denominator - The denominator of the number.
	 */
	public constructor(
		numerator: Readonly<BigNumberLike> = 0n,
		denominator: Readonly<BigNumberLike> = 1n
	) {
		switch (typeof numerator) {
			case "bigint":
			case "boolean":
				this.numerator = BigInt(numerator);
				this.denominator = 1n;
				break;
			case "number":
			case "string": {
				let n = Number(numerator);
				if (isNaN(n)) {
					throw new Error(`Invalid numerator \`${numerator.toString()}\`.`);
				}

				let d = 1;
				while (n % 1 || d % 1) {
					n *= 10;
					d *= 10;
				}

				this.numerator = BigInt(n);
				this.denominator = BigInt(d);
				break;
			}
			case "object":
				this.numerator = numerator.numerator;
				this.denominator = numerator.denominator;
				break;
			default:
				throw new Error(`Invalid numerator type \`${typeof numerator}\`.`);
		}

		switch (typeof denominator) {
			case "bigint":
			case "boolean":
				this.denominator *= BigInt(denominator);
				break;
			case "number":
			case "string": {
				let n = Number(denominator);
				if (isNaN(n)) {
					throw new Error(`Invalid denominator \`${denominator.toString()}\`.`);
				}

				let d = 1;
				while (n % 1 || d % 1) {
					n *= 10;
					d *= 10;
				}

				this.numerator *= BigInt(d);
				this.denominator *= BigInt(n);
				break;
			}
			case "object":
				this.numerator *= denominator.denominator;
				this.denominator *= denominator.numerator;
				break;
			default:
				throw new Error(`Invalid denominator type \`${typeof denominator}\`.`);
		}

		// Switch signs such that only the numerator can be negative.
		if (this.denominator < 0n) {
			this.numerator *= -1n;
			this.denominator *= -1n;
		}

		// Divide both parts by their greatest common divisor.
		const gcd = greatestCommonDivisor(this.numerator, this.denominator);
		if (gcd > 1n) {
			this.numerator /= gcd;
			this.denominator /= gcd;
		}
	}

	/**
	 * Add a number to this number.
	 * @param n - The other number.
	 * @returns This number.
	 */
	public add(n: Readonly<BigNumberLike>): BigNumber {
		const n2 = new BigNumber(n);
		return new BigNumber(
			this.numerator * n2.denominator + n2.numerator * this.denominator,
			this.denominator * n2.denominator
		);
	}

	/**
	 * Divide this number by a number.
	 * @param n - The other number.
	 * @returns This number.
	 */
	public divide(n: Readonly<BigNumberLike>): BigNumber {
		return new BigNumber(this, n);
	}

	/**
	 * Create an approximation of this number with a denominator no greater than the given value.
	 * @param maxDenominator - The maximum allowed denominator on the approximation.
	 * @returns The approximation.
	 */
	public limitDenominator(maxDenominator: Readonly<BigNumberLike>): BigNumber {
		const numMaxD = Number(
			typeof maxDenominator === "object" ?
				maxDenominator.toNumber()
			:	maxDenominator
		);
		if (isNaN(numMaxD)) {
			throw new Error(
				`Cannot parse a denominator from \`${maxDenominator.toString()}\`.`
			);
		}

		if (numMaxD % 1) {
			throw new Error("The denominator must be an integer.");
		}

		const maxD = BigInt(numMaxD);

		// Below here uses the algorithm from Python's `limit_denominator`: https://github.com/python/cpython/blob/2373d433829b218fbc960778be9b9551c45659b1/Lib/fractions.py#L384.
		if (maxD < 1n) {
			throw new Error("The denominator must be a positive integer.");
		}

		if (this.denominator <= maxD) {
			return this;
		}

		let p0 = 0n;
		let q0 = 1n;
		let p1 = 1n;
		let q1 = 0n;
		let n = this.numerator;
		let d = this.denominator;
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
		while (true) {
			const a = n / d;
			const q2 = q0 + a * q1;
			if (q2 > maxD) {
				break;
			}

			[p0, q0, p1, q1] = [p1, q1, p0 + a * p1, q2];
			[n, d] = [d, n - a * d];
		}

		const k = (maxD - q0) / q1;
		return 2n * d * (q0 + k * q1) <= this.denominator ?
				new BigNumber(p1, q1)
			:	new BigNumber(p0 + k * p1, q0 + k * q1);
	}

	/**
	 * Multiply this number by a number.
	 * @param n - The other number.
	 * @returns This number.
	 */
	public multiply(n: Readonly<BigNumberLike>): BigNumber {
		const n2 = new BigNumber(n);
		return new BigNumber(
			this.numerator * n2.numerator,
			this.denominator * n2.denominator
		);
	}

	/**
	 * Subtract a number from this number.
	 * @param n - The other number.
	 * @returns This number.
	 */
	public subtract(n: Readonly<BigNumberLike>): BigNumber {
		const n2 = new BigNumber(n);
		return new BigNumber(
			this.numerator * n2.denominator - n2.numerator * this.denominator,
			this.denominator * n2.denominator
		);
	}

	/**
	 * Convert this number to a regular `number`. Might result in loss of precision.
	 * @returns This number as a `number`.
	 */
	public toNumber(): number {
		return this.denominator === 0n ?
				NaN
			:	Number(this.numerator / this.denominator) +
					Number(this.numerator % this.denominator) / Number(this.denominator);
	}

	/**
	 * Convert this number to a string.
	 * @returns A string representation of this number.
	 */
	public toString(): string {
		return (
			this.denominator === 0n ? "NaN"
			: this.denominator === 1n ? this.numerator.toString()
			: `${this.numerator.toString()}/${this.denominator.toString()}`
		);
	}
}
