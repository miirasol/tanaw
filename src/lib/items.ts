// Invented sample data: one Auditing mock exam. No real students or results.

export const exam = {
	program: "BS Accountancy",
	subject: "Auditing",
	name: "Mock Board 1",
	date: "Jan 16, 2027",
	examinees: 52,
};

export type Flag = "keep" | "revise" | "discard";

type Row = [
	topic: string,
	stem: string,
	choices: string[], // the first choice is the correct one
	difficulty: number, // share of students who got it right
	discrimination: number,
	wrongPicks: number[], // percent choosing each wrong choice
];

// biome-ignore format: one item per block reads better than one value per line
const rows: Row[] = [
	["Audit risk", "Which component of audit risk can the auditor control directly?", ["Detection risk", "Inherent risk", "Control risk", "Business risk"], 0.62, 0.46, [12, 21, 5]],
	["Materiality", "As the planned materiality level is lowered, the amount of evidence needed generally:", ["Increases", "Decreases", "Stays the same", "Cannot be determined"], 0.71, 0.38, [18, 7, 4]],
	["Evidence", "Which evidence is ordinarily the most reliable?", ["A bank confirmation sent directly to the auditor", "A sales invoice kept by the client", "An oral statement by the controller", "A client-prepared aging schedule"], 0.94, 0.08, [3, 2, 1]],
	["Internal control", "Which duties should be separated to prevent concealed theft of cash?", ["Receiving cash and recording receivables", "Preparing budgets and approving them", "Hiring staff and training them", "Ordering supplies and filing purchase orders"], 0.66, 0.41, [15, 11, 8]],
	["Sampling", "In tests of controls, the risk of over-reliance mainly affects the audit's:", ["Effectiveness", "Efficiency", "Fee", "Timing"], 0.44, 0.33, [44, 6, 6]],
	["Assertions", "Tracing shipping documents to the sales journal mainly tests which assertion?", ["Completeness", "Occurrence", "Valuation", "Presentation"], 0.39, 0.52, [48, 8, 5]],
	["Opinion", "A material but not pervasive misstatement leads to which opinion?", ["Qualified", "Adverse", "Disclaimer", "Unmodified"], 0.74, 0.44, [14, 8, 4]],
	["Planning", "Analytical procedures used in planning are mainly intended to:", ["Identify areas of possible risk", "Replace tests of details", "Test operating effectiveness", "Confirm account balances"], 0.69, 0.36, [13, 12, 6]],
	["Fraud", "Which is a fraud risk factor related to pressure?", ["Bonuses tied to aggressive profit targets", "Weak segregation of duties", "No internal audit function", "Management's belief that rules are flexible"], 0.57, 0.18, [27, 9, 7]],
	["Documentation", "Audit documentation is primarily the property of the:", ["Auditor", "Client", "Regulator", "Shareholders"], 0.91, 0.22, [7, 1, 1]],
	["Subsequent events", "Up to which date must the auditor actively search for subsequent events?", ["Date of the auditor's report", "Balance sheet date", "Date the statements are mailed", "Date of the next interim report"], 0.48, 0.49, [22, 24, 6]],
	["Going concern", "Substantial doubt about going concern that is adequately disclosed calls for:", ["An unmodified opinion with a separate going concern section", "An adverse opinion", "A disclaimer of opinion", "No mention in the report"], 0.27, -0.06, [21, 46, 6]],
	["Confirmations", "Positive confirmations are preferred over negative ones when:", ["Individual balances are large", "Control risk is assessed as low", "Many small balances exist", "Recipients are likely to reply carefully to any request"], 0.64, 0.43, [10, 19, 7]],
	["Inventory", "Test counts traced from the floor to the count sheets mainly test:", ["Completeness", "Existence", "Rights and obligations", "Classification"], 0.35, 0.05, [51, 9, 5]],
	["Ethics", "Which threat arises when an auditor holds shares in an audit client?", ["Self-interest", "Self-review", "Advocacy", "Familiarity"], 0.88, 0.31, [6, 3, 3]],
	["Cash", "A proof of cash is most useful for detecting:", ["Unrecorded receipts and disbursements within a period", "Obsolete inventory", "Overvalued equipment", "Unrecorded depreciation"], 0.53, 0.55, [25, 12, 10]],
	["Liabilities", "The best procedure to find unrecorded liabilities is to:", ["Examine payments made after year-end", "Confirm recorded payables with zero exceptions", "Recompute interest expense", "Foot the payables ledger"], 0.58, 0.47, [28, 9, 5]],
	["Engagement", "Before accepting a new audit, the incoming auditor should first:", ["Communicate with the predecessor auditor", "Prepare the audit program", "Perform analytical procedures", "Sign the management representation letter"], 0.77, 0.27, [11, 9, 3]],
	["IT controls", "Which is an application control?", ["An edit check that rejects invalid account numbers", "Restricted entry to the server room", "A disaster recovery plan", "A policy on program changes"], 0.51, 0.4, [24, 14, 11]],
	["Representations", "Written representations from management:", ["Do not replace other audit procedures", "Are optional in a full audit", "Reduce the auditor's responsibility", "Are dated at the balance sheet date"], 0.73, 0.35, [8, 9, 10]],
	["Payroll", "To test for fictitious employees, the auditor should start from the:", ["Payroll register and trace to personnel files", "Personnel files and trace to the register", "Time cards and trace to job tickets", "Tax returns and trace to the ledger"], 0.42, 0.29, [46, 7, 5]],
	["Group audits", "The group engagement partner's responsibility for the group opinion is:", ["Not reduced by using component auditors", "Shared equally with component auditors", "Removed for foreign components", "Limited to the parent company"], 0.82, 0.37, [10, 5, 3]],
	["Estimates", "Which best tests the reasonableness of an allowance for doubtful accounts?", ["Review collections after year-end", "Confirm only the largest balances", "Foot the receivables ledger", "Inspect the credit manager's job description"], 0.61, 0.51, [19, 13, 7]],
	["Reporting", "Where does an emphasis of matter paragraph point the reader?", ["To a matter properly disclosed that is fundamental to understanding", "To a material misstatement", "To a scope limitation", "To a deficiency in internal control"], 0.31, 0.14, [39, 17, 13]],
];

export type Item = {
	no: number;
	topic: string;
	stem: string;
	difficulty: number;
	discrimination: number;
	flag: Flag;
	reasons: string[];
	choices: { letter: string; text: string; share: number; correct: boolean }[];
};

// Provisional cut-offs. The real ones are still to be taken from our sources.
export const limits = {
	discard: 0.1, // discrimination below this
	keep: 0.3, // discrimination needed to keep
	hard: 0.3, // share correct below this is very hard
	easy: 0.85, // share correct above this is very easy
	idle: 5, // percent of students a wrong choice should attract
};

export function judge(
	difficulty: number,
	discrimination: number,
	wrongPicks: number[],
) {
	if (discrimination < limits.discard) {
		return {
			flag: "discard" as Flag,
			reasons: [
				discrimination < 0
					? "Weaker students got this right more often than stronger ones."
					: "It barely separates stronger students from weaker ones.",
			],
		};
	}
	const reasons: string[] = [];
	if (discrimination < limits.keep)
		reasons.push("Low discrimination (below 0.30).");
	if (difficulty < limits.hard)
		reasons.push("Very hard: under 30% answered correctly.");
	if (difficulty > limits.easy)
		reasons.push("Very easy: over 85% answered correctly.");
	const idle = wrongPicks.filter((share) => share < limits.idle).length;
	if (idle)
		reasons.push(
			`${idle} wrong ${idle > 1 ? "choices were" : "choice was"} picked by under 5%.`,
		);
	return {
		flag: (reasons.length ? "revise" : "keep") as Flag,
		reasons: reasons.length ? reasons : ["All statistics are within range."],
	};
}

export const items: Item[] = rows.map(
	([topic, stem, texts, difficulty, discrimination, wrong], i) => {
		const key = (i * 7 + 1) % 4; // move the correct answer off position A
		const choices = texts
			.slice(1)
			.map((text, n) => ({ text, share: wrong[n], correct: false }));
		choices.splice(key, 0, {
			text: texts[0],
			share: Math.round(difficulty * 100),
			correct: true,
		});
		return {
			no: i + 1,
			topic,
			stem,
			difficulty,
			discrimination,
			...judge(difficulty, discrimination, wrong),
			choices: choices.map((c, n) => ({ ...c, letter: "ABCD"[n] })),
		};
	},
);

/** Which of an item's statistics miss the keep range. */
export const outside = (item: Item) => ({
	difficulty: item.difficulty < limits.hard || item.difficulty > limits.easy,
	discrimination: item.discrimination < limits.keep,
	choices: item.choices.some((c) => !c.correct && c.share < limits.idle),
});

export const flags: Flag[] = ["keep", "revise", "discard"];
export const flagName: Record<Flag, string> = {
	keep: "Keep",
	revise: "Revise",
	discard: "Discard",
};
export const flagColor: Record<Flag, string> = {
	keep: "#0b8a0b",
	revise: "#e69a00",
	discard: "#d03b3b",
};
export const count = (flag: Flag) =>
	items.filter((item) => item.flag === flag).length;
export const firstProblem =
	items.find((item) => item.flag === "discard") ?? items[0];
