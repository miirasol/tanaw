// Invented sample data: one batch and its mock exam. No real students or results.

import type { Flag } from "./items";

export const subjects = [
	["FAR", "Financial Accounting and Reporting"],
	["AFAR", "Advanced Financial Accounting and Reporting"],
	["MS", "Management Services"],
	["AUD", "Auditing"],
	["TAX", "Taxation"],
	["RFBT", "Regulatory Framework for Business Transactions"],
] as const;

export type Risk = "high" | "medium" | "low";
export const risks: Risk[] = ["high", "medium", "low"];
export const riskName: Record<Risk, string> = {
	high: "Would fail now",
	medium: "Borderline",
	low: "On track",
};
// Risk reuses the shapes and colors of the question flags.
export const riskMark: Record<Risk, Flag> = {
	high: "discard",
	medium: "revise",
	low: "keep",
};

// CPA passing rule: 75 average, no subject below 65.
export const passing = 75;
export const minimum = 65;
// Sample margin: passing, but under either of these, is borderline.
export const safeAverage = 78;
export const safeScore = 70;

export const riskRule = `Sample rule, not a prediction yet. Would fail now: average below ${passing} or any subject below ${minimum}. Borderline: passing, but average below ${safeAverage} or a subject below ${safeScore}. On track: clear of both. The trained model will replace this.`;

export type Student = {
	id: number;
	name: string;
	scores: number[]; // same order as subjects
	average: number;
	risk: Risk;
	reasons: string[];
};

/** Sample risk label: how a mock result compares with the passing rule. */
export function assess(scores: number[]) {
	const average =
		Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
	const below = subjects
		.map(([code], i) => ({ code, score: scores[i] }))
		.filter((s) => s.score < minimum)
		.sort((a, b) => a.score - b.score);
	const lowest = Math.min(...scores);
	const risk: Risk =
		average < passing || below.length
			? "high"
			: average < safeAverage || lowest < safeScore
				? "medium"
				: "low";
	const reasons: string[] = [];
	if (average < passing)
		reasons.push(
			`Average is ${average.toFixed(1)}. The passing average is ${passing}.`,
		);
	if (below.length)
		reasons.push(
			`Below the ${minimum} minimum in ${below.map((s) => `${s.code} (${s.score})`).join(", ")}.`,
		);
	if (risk === "medium")
		reasons.push(
			`Passes, but close: average ${average.toFixed(1)}, lowest subject ${lowest}.`,
		);
	if (risk === "low")
		reasons.push("Clear of the passing average and every subject minimum.");
	return { average, risk, reasons };
}

const names =
	"Abad, Carlo|Aguilar, Denise|Alonzo, Mika|Bautista, Paolo|Belmonte, Trisha|Cabrera, Joshua|Castillo, Andrea|Corpuz, Miguel|Cruz, Angelica|Dela Cruz, Marco|De Leon, Patricia|Diaz, Kevin|Domingo, Shaira|Enriquez, Luis|Espiritu, Camille|Fajardo, Renz|Fernandez, Bea|Flores, Adrian|Garcia, Nicole|Gomez, Rafael|Gonzales, Kyla|Hernandez, Jomar|Ignacio, Clarisse|Javier, Enzo|Lazaro, Hannah|Lim, Kristoffer|Lopez, Janine|Magno, Elijah|Manalo, Rica|Marquez, Dominic|Mendoza, Alyssa|Mercado, Vince|Morales, Jessa|Navarro, Gab|Ocampo, Therese|Ortega, Ivan|Padilla, Lianne|Pascual, Noel|Perez, Danica|Quinto, Jerome|Ramos, Sofia|Reyes, Nathan|Rivera, Pauline|Rosales, Kenneth|Salazar, Erika|Santiago, Leo|Santos, Mariel|Soriano, Jude|Tolentino, Faith|Valdez, Aaron|Villanueva, Grace|Yap, Lorenzo".split(
		"|",
	);

// How this batch does in each subject compared with its own average.
const strength = [3, -6, 2, 5, -8, 4];

export const students: Student[] = names.map((name, i) => {
	const level = 55 + ((i * 23) % 52) * 0.6; // spreads the batch from 55 to 86
	const scores = strength.map((s, j) =>
		Math.round(Math.min(97, level + s + ((i * 17 + j * 29) % 13) - 6)),
	);
	return { id: i + 1, name, scores, ...assess(scores) };
});

// The student shown on the student screens.
export const me =
	students.find((s) => s.name === "Domingo, Shaira") ?? students[0];

// Sample topics to review, in the same order as subjects.
export const weakTopics = [
	["Leases", "Revenue from contracts"],
	["Business combinations", "Foreign currency translation"],
	["Standard costing", "Capital budgeting"],
	["Going concern", "Emphasis of matter"],
	["Value-added tax", "Estate and donor's tax"],
	["Negotiable instruments", "Corporations"],
];

// One faculty member's own class: half of the batch, Auditing only.
export const auditing = subjects.findIndex(([code]) => code === "AUD");
export const myClass = students
	.filter((s) => s.id % 2 === 1)
	.map((s) => ({ id: s.id, name: s.name, score: s.scores[auditing] }))
	.sort((a, b) => a.score - b.score);
