import { expect, test } from "bun:test";
import { assess, risks, students } from "./students";

test("risk follows the CPA passing rule", () => {
	expect(assess([78, 78, 78, 78, 78, 78]).risk).toBe("low");
	expect(assess([75, 75, 75, 75, 75, 75]).risk).toBe("medium");
	expect(assess([90, 90, 90, 90, 90, 69]).risk).toBe("medium");
	expect(assess([90, 90, 90, 90, 90, 64]).risk).toBe("high");
	expect(assess([74, 74, 74, 74, 74, 74]).risk).toBe("high");
});

test("sample batch has 52 different students and every risk level", () => {
	expect(new Set(students.map((s) => s.name)).size).toBe(52);
	for (const risk of risks) {
		expect(students.filter((s) => s.risk === risk).length).toBeGreaterThan(5);
	}
});
