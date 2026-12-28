"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]";
const button =
	"rounded-full border px-5 py-2 text-sm font-medium cursor-pointer transition-colors disabled:cursor-default disabled:opacity-40";
const primary = `${button} border-[#0c1f40] bg-[#0c1f40] text-white hover:bg-[#1b3260]`;
const secondary = `${button} border-[#cdcdcd] enabled:hover:bg-slate-50`;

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
				<section className={`${card} mt-6 max-w-2xl`}>
					<h2 className="font-semibold">Before you start</h2>
					<ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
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
				<section className={`${card} mt-6 max-w-2xl`} role="status">
					<h2 className="text-xl font-semibold">
						{attempt.used === null
							? "Time is up. Exam submitted."
							: "Exam submitted"}
					</h2>
					<p className="mt-2 text-sm">
						You answered {answered} of {questions.length} questions in{" "}
						{clock(attempt.used ?? minutes * 60)}.
					</p>
					<p className="mt-1 text-sm text-[#6b7280]">
						Your score and the answers will appear after your faculty release
						them.
					</p>
					<Link href="/d/readiness" className={`${primary} mt-5 inline-block`}>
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
			<div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e0e4] bg-white py-3">
				<div>
					<h1 className="text-xl font-bold tracking-tight text-[#0c1f40]">
						{title}
					</h1>
					<p className="text-sm text-[#6b7280]">
						{answered} of {questions.length} answered
					</p>
				</div>
				<div
					className={`rounded-xl px-4 py-2 text-right ${low ? "bg-[#f8d2d2]" : "bg-[#e8edf6]"}`}
				>
					<span className="block text-xs">
						{low ? "Less than 5 minutes" : "Time left"}
					</span>
					<span
						role="timer"
						className="text-2xl font-bold text-[#0c1f40] tabular-nums"
					>
						{clock(left)}
					</span>
				</div>
				<span className="sr-only" aria-live="assertive">
					{low && (left <= 60 ? "1 minute left" : "Less than 5 minutes left")}
				</span>
			</div>

			<div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_19rem]">
				<section className={card}>
					<fieldset>
						<legend className="w-full">
							<span className="rounded-md bg-[#f4f4f5] px-2.5 py-1 text-xs text-[#6b7280]">
								Question {q.no} of {questions.length}
							</span>
							<span className="mt-4 block text-lg leading-snug font-semibold">
								{q.stem}
							</span>
						</legend>
						<div className="mt-4 space-y-2">
							{q.choices.map((c) => (
								<label
									key={c.letter}
									className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#e0e0e4] p-3 text-sm hover:bg-slate-50 has-checked:border-[#0c1f40] has-checked:bg-[#e8edf6]"
								>
									<input
										type="radio"
										name={`q${q.no}`}
										checked={answers[q.no] === c.letter}
										onChange={() =>
											setAnswers({ ...answers, [q.no]: c.letter })
										}
										className="size-4 shrink-0 accent-[#0c1f40]"
									/>
									<span>
										{c.letter}. {c.text}
									</span>
								</label>
							))}
						</div>
					</fieldset>

					<div className="mt-5 flex flex-wrap items-center justify-between gap-2">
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
							className={`${secondary} aria-pressed:border-[#e69a00] aria-pressed:bg-[#ffe9b8]!`}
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
								className={primary}
								disabled={last}
								onClick={() => setCurrent(current + 1)}
							>
								Next
							</button>
						</div>
					</div>
				</section>

				<section className={card}>
					<h2 className="font-semibold">Questions</h2>
					<div className="mt-3 grid grid-cols-6 gap-1.5">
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
									className={`${done ? "bg-[#0c1f40] text-white" : "border border-[#cdcdcd]"} relative h-10 cursor-pointer rounded-lg text-sm font-semibold tabular-nums aria-[current=step]:outline-3 aria-[current=step]:outline-offset-1 aria-[current=step]:outline-[#2563eb]`}
								>
									{item.no}
									{flag && <Corner />}
								</button>
							);
						})}
					</div>
					<ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6b7280]">
						<li className="flex items-center gap-1.5">
							<span className="size-3 rounded-sm bg-[#0c1f40]" /> Answered
						</li>
						<li className="flex items-center gap-1.5">
							<span className="size-3 rounded-sm border border-[#cdcdcd]" />{" "}
							Blank
						</li>
						<li className="flex items-center gap-1.5">
							<span className="size-2 rotate-45 bg-[#e69a00]" /> Marked
						</li>
					</ul>

					{confirming ? (
						<div role="alert" className="mt-4 rounded-xl bg-[#ffe9b8] p-3">
							<p className="text-sm">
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
									className={`${secondary} bg-white`}
									onClick={() => setConfirming(false)}
								>
									Keep working
								</button>
							</div>
						</div>
					) : (
						<button
							type="button"
							className={`${secondary} mt-4 w-full`}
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
		<>
			<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
				{title}
			</h1>
			<p className="mt-1 text-sm text-[#6b7280]">{exam.program} · Mock exam</p>
		</>
	);
}

/** The diamond on a tile marked for review. */
function Corner() {
	return (
		<span className="absolute -top-0.5 -right-0.5 size-2.5 rotate-45 bg-[#e69a00] ring-1 ring-white" />
	);
}
