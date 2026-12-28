import { expect, test } from "bun:test";
import { items, judge } from "./items";
import { suggestions } from "./suggestions";

test("flags follow the provisional cut-offs", () => {
	expect(judge(0.6, 0.45, [20, 12, 8]).flag).toBe("keep");
	expect(judge(0.6, 0.29, [20, 12, 8]).flag).toBe("revise");
	expect(judge(0.9, 0.4, [4, 3, 3]).flag).toBe("revise");
	expect(judge(0.3, 0.09, [30, 20, 20]).flag).toBe("discard");
});

test("choice shares of every sample item add up to 100", () => {
	for (const item of items) {
		expect(item.choices.reduce((sum, c) => sum + c.share, 0)).toBe(100);
	}
});

test("every flagged sample item has a suggestion with four choices", () => {
	for (const item of items) {
		expect(suggestions[item.no]?.choices.length).toBe(
			item.flag === "keep" ? undefined : 4,
		);
	}
});
