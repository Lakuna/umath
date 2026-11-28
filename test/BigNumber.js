import { equal } from "node:assert/strict";
import { describe, it } from "node:test";

import BigNumber from "../dist/utility/BigNumber.js";

void describe("BigNumber", () => {
	void it("should print full numbers as non-fractions", () => {
		equal(new BigNumber(3).toString(), "3");
	});

	void it("should move negatives to the dividend", () => {
		equal(new BigNumber(2, -1).toString(), "-2");
	});

	void it("should simplify fractions", () => {
		equal(new BigNumber(2, 4).toString(), "1/2");
	});

	void it("should work with integers", () => {
		equal(new BigNumber(0.3).toString(), "3/10");
	});

	void it("should be able to be created from multiple fractions", () => {
		equal(
			new BigNumber(new BigNumber(3, 2), new BigNumber(4, 5)).toString(),
			"15/8"
		);
	});

	void it("should properly add numbers", () => {
		equal(new BigNumber(5).add(7).toString(), "12");
	});

	void it("should properly multiply fractions", () => {
		equal(new BigNumber(1 / 2).multiply(1 / 2).toString(), "1/4");
	});

	void it("should be able to limit the denominator", async (t) => {
		await t.test("0.1 + 0.2, 100", () => {
			equal(new BigNumber(0.1 + 0.2).limitDenominator(100).toString(), "3/10");
		});

		await t.test("Math.PI, 10", () => {
			equal(new BigNumber(Math.PI).limitDenominator(10).toString(), "22/7");
		});

		await t.test("Math.PI, 100", () => {
			equal(new BigNumber(Math.PI).limitDenominator(100).toString(), "311/99");
		});

		await t.test("4321/8765, 10000", () => {
			equal(
				new BigNumber(4321, 8765).limitDenominator(10000).toString(),
				"4321/8765"
			);
		});
	});
});
