"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Facts } from "@/components/parts";
import { usable, useBank } from "@/lib/bank";
import { exam } from "@/lib/items";
import { useSaved } from "@/lib/saved";

type Question = {
	no: number;
	stem: string;
	choices: { letter: string; text: string }[];
};

const minutes = 30;
const title = `${exam.subject}: Mock Board 2`;
const primary = "al-btn";
const secondary = "al-btn al-btn-quiet";

const clock = (seconds: number) =>
	`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

type Attempt = {
	questions: Question[];
	deadline: number;
	current: number;
	answers: Record<number, string>;
	marked: number[];
	used: number | null; // seconds taken, once submitted
};

export function MockScreen() {
	const [bank] = useBank();
	const [attempt, setAttempt] = useSaved<Attempt | null>("mock", null);
	const [now, setNow] = useState(() => Date.now());
	const [confirming, setConfirming] = useState(false);

	// Counts from the end time, so leaving the page or the tab does not stop it.
	const left = attempt
		? Math.min(
				minutes * 60,
				Math.max(0, Math.ceil((attempt.deadline - now) / 1000)),
			)
		: minutes * 60;
	const submitted = !!attempt && (attempt.used !== null || left === 0);
	const running = !!attempt && !submitted;

	useEffect(() => {
		if (!running) return;
		setNow(Date.now());
		const timer = setInterval(() => setNow(Date.now()), 250);
		return () => clearInterval(timer);
	}, [running]);

	function start() {
		// The student's screen gets no answer key or statistics.
		const questions = usable(bank).map((q, i) => ({
			no: i + 1,
			stem: q.stem,
			choices: q.choices.map((text, n) => ({ letter: "ABCD"[n], text })),
		}));
		setNow(Date.now());
		setAttempt({
			questions,
			deadline: Date.now() + minutes * 60_000,
			current: 0,
			answers: {},
			marked: [],
			used: null,
		});
	}

	if (!attempt)
		return (
			<>
				<Heading />
				<section className="al-sheet al-paper">
					<h2>Before you start</h2>
					<ul className="al-list">
						<li>
							{usable(bank).length} questions, {minutes} minutes.
						</li>
						<li>The timer starts when you press Start and does not pause.</li>
						<li>You can skip questions, go back and change answers.</li>
						<li>
							Your answers are kept if you leave this page, but the timer keeps
							running.
						</li>
						<li>When time runs out, your answers are submitted as they are.</li>
						<li>A blank counts as wrong.</li>
						<li>Answers are shown only after your faculty release them.</li>
					</ul>
					<button type="button" className={`${primary} mt-5`} onClick={start}>
						Start exam
					</button>
				</section>
			</>
		);

	const { questions, current, answers, marked } = attempt;
	const update = (change: Partial<Attempt>) =>
		setAttempt({ ...attempt, ...change });
	const setCurrent = (n: number) => update({ current: n });
	const setAnswers = (next: Record<number, string>) =>
		update({ answers: next });
	const setMarked = (next: number[]) => update({ marked: next });
	const answered = Object.keys(answers).length;
	const blank = questions.length - answered;

	if (submitted)
		return (
			<>
				<Heading />
				<section className="al-sheet al-paper" role="status">
					<h2>
						{attempt.used === null
							? "Time is up. Exam submitted."
							: "Exam submitted"}
					</h2>
					<p className="mt-2">
						You answered {answered} of {questions.length} questions in{" "}
						{clock(attempt.used ?? minutes * 60)}.
					</p>
					<p className="mt-1">
						Your score and the answers will appear after your faculty release
						them.
					</p>
					<Link href="/d/readiness" className={`${primary} mt-5`}>
						Go to My readiness
					</Link>
				</section>
			</>
		);

	const q = questions[current];
	const isMarked = marked.includes(q.no);
	const last = current === questions.length - 1;
	const low = left <= 5 * 60;

	return (
		<>
			<div className="al-exam-head">
				<div>
					<h1>{title}</h1>
					<p>
						{answered} of {questions.length} answered
					</p>
				</div>
				<div className="al-timer" data-flag={low ? "discard" : undefined}>
					<span>{low ? "Less than 5 minutes" : "Time left"}</span>
					<span role="timer" className="al-num">
						{clock(left)}
					</span>
				</div>
				<span className="sr-only" aria-live="assertive">
					{low && (left <= 60 ? "1 minute left" : "Less than 5 minutes left")}
				</span>
			</div>

			<div className="al-exam">
				<section className="al-sheet">
					<fieldset>
						<legend className="w-full">
							<span className="al-qno">
								Question {q.no} of {questions.length}
							</span>
							<span className="al-stem block">{q.stem}</span>
						</legend>
						<div className="al-answers">
							{q.choices.map((c) => (
								<label key={c.letter}>
									<input
										type="radio"
										name={`q${q.no}`}
										checked={answers[q.no] === c.letter}
										onChange={() =>
											setAnswers({ ...answers, [q.no]: c.letter })
										}
									/>
									<span>
										{c.letter}. {c.text}
									</span>
								</label>
							))}
						</div>
					</fieldset>

					<div className="al-actions" data-split>
						<button
							type="button"
							aria-pressed={isMarked}
							onClick={() =>
								setMarked(
									isMarked
										? marked.filter((n) => n !== q.no)
										: [...marked, q.no],
								)
							}
							className={`${secondary} al-mark`}
						>
							{isMarked ? "Marked for review" : "Mark for review"}
						</button>
						<div className="flex gap-2">
							<button
								type="button"
								className={secondary}
								disabled={current === 0}
								onClick={() => setCurrent(current - 1)}
							>
								Previous
							</button>
							<button
								type="button"
								className={confirming ? secondary : primary}
								disabled={last}
								onClick={() => setCurrent(current + 1)}
							>
								Next
							</button>
						</div>
					</div>
				</section>

				<section className="al-panel">
					<h2>Questions</h2>
					<div className="al-tiles">
						{questions.map((item, i) => {
							const done = item.no in answers;
							const flag = marked.includes(item.no);
							return (
								<button
									type="button"
									key={item.no}
									aria-current={i === current ? "step" : undefined}
									aria-label={`Question ${item.no}, ${done ? "answered" : "not answered"}${flag ? ", marked for review" : ""}`}
									onClick={() => setCurrent(i)}
									data-done={done || undefined}
								>
									{item.no}
									{flag && <i />}
								</button>
							);
						})}
					</div>
					<ul className="al-legend">
						<li>
							<span data-done /> Answered
						</li>
						<li>
							<span /> Blank
						</li>
						<li>
							<i /> Marked
						</li>
					</ul>

					{confirming ? (
						<div role="alert" className="al-callout">
							<p>
								<strong>Submit now?</strong>{" "}
								{blank ? `${blank} still blank. ` : "All answered. "}
								{marked.length > 0 && `${marked.length} marked for review. `}
								You cannot change answers after this.
							</p>
							<div className="mt-3 flex flex-wrap gap-2">
								<button
									type="button"
									className={primary}
									onClick={() => update({ used: minutes * 60 - left })}
								>
									Yes, submit
								</button>
								<button
									type="button"
									className={secondary}
									onClick={() => setConfirming(false)}
								>
									Keep working
								</button>
							</div>
						</div>
					) : (
						<button
							type="button"
							className={`${secondary} mt-4 w-full justify-center`}
							onClick={() => setConfirming(true)}
						>
							Submit exam
						</button>
					)}
				</section>
			</div>
		</>
	);
}

function Heading() {
	return (
		<header className="al-head">
			<h1>{title}</h1>
			<Facts of={{ Program: exam.program, Type: "Mock exam" }} />
		</header>
	);
}
