// The question bank shared by the faculty screens and the next mock exam.
import { type Flag, items } from "./items";
import { useSaved } from "./saved";
import { auditing, subjects } from "./students";

export type Question = {
	no: number;
	subject: string;
	topic: string;
	stem: string;
	choices: string[];
	correct: number;
	flag: Flag | null; // null until students have answered it in a mock exam
	retired?: boolean;
};

export const sample: Question[] = items.map((i) => ({
	no: i.no,
	subject: subjects[auditing][0],
	topic: i.topic,
	stem: i.stem,
	choices: i.choices.map((c) => c.text),
	correct: i.choices.findIndex((c) => c.correct),
	flag: i.flag,
}));

/** Questions fit for a new mock exam: not retired, and either good or newly written. */
export const usable = (bank: Question[]) =>
	bank.filter(
		(q) =>
			!q.retired &&
			q.subject === subjects[auditing][0] &&
			(q.flag === "keep" || q.flag === null),
	);

export const useBank = () => useSaved("bank", sample);
