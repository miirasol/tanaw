"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Sign, Verdict } from "@/components/parts";
import { type Question, useBank } from "@/lib/bank";
import { flagName, flags } from "@/lib/items";
import { auditing, subjects } from "@/lib/students";
import { suggestions } from "@/lib/suggestions";

const primary = "al-btn";
const secondary = "al-btn al-btn-quiet";

const filters = ["all", ...flags, "new", "retired"] as const;
type Filter = (typeof filters)[number];
const matches = (q: Question, f: Filter) =>
	f === "retired"
		? !!q.retired
		: !q.retired && (f === "all" || (f === "new" ? !q.flag : q.flag === f));
const filterName = (f: Filter) =>
	f === "all"
		? "All"
		: f === "new"
			? "Not yet tested"
			: f === "retired"
				? "Retired"
				: flagName[f];

export function QuestionBankScreen() {
	const [questions, setQuestions] = useBank();
	const [filter, setFilter] = useState<Filter>("all");
	const [search, setSearch] = useState("");
	// The question in the form: "new", a question number, or closed.
	const [editing, setEditing] = useState<number | "new" | null>(null);
	const [message, setMessage] = useState("");

	const words = search.trim().toLowerCase();
	const shown = questions.filter(
		(q) =>
			matches(q, filter) &&
			`${q.topic} ${q.stem}`.toLowerCase().includes(words),
	);

	const open = (target: number | "new") => {
		setEditing(target);
		setMessage("");
	};

	function save(question: Question) {
		const exists = questions.some((q) => q.no === question.no);
		setQuestions(
			exists
				? questions.map((q) => (q.no === question.no ? question : q))
				: [question, ...questions],
		);
		setMessage(
			exists
				? `Q${question.no} saved.`
				: `Q${question.no} added to the question bank.`,
		);
		setEditing(null);
		setFilter("all");
		setSearch("");
	}

	return (
		<>
			<header className="al-head">
				<div>
					<h1>Question bank</h1>
					<p className="mt-1">
						{questions.filter((q) => !q.retired).length} questions in{" "}
						{subjects[auditing][1]}
					</p>
				</div>
				<button
					type="button"
					className={editing === null ? primary : secondary}
					onClick={() => open("new")}
				>
					Add question
				</button>
			</header>

			{editing === "new" && (
				<Form
					onSave={save}
					onCancel={() => setEditing(null)}
					question={{
						no: questions.length + 1,
						subject: subjects[auditing][0],
						topic: "",
						stem: "",
						choices: ["", "", "", ""],
						correct: 0,
						flag: null,
					}}
				/>
			)}

			<section className="al-sheet">
				<div className="al-tools">
					<fieldset className="al-filter">
						<legend className="sr-only">Show questions</legend>
						{filters.map((f) => {
							const flag = flags.find((name) => name === f);
							return (
								<button
									type="button"
									key={f}
									data-flag={flag}
									aria-pressed={filter === f}
									onClick={() => setFilter(f)}
								>
									{flag && <Sign flag={flag} />}
									{filterName(f)}{" "}
									{questions.filter((q) => matches(q, f)).length}
								</button>
							);
						})}
					</fieldset>
					<input
						type="search"
						aria-label="Search questions"
						placeholder="Search questions"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						className="al-input"
					/>
				</div>
				<p aria-live="polite" className="al-message">
					{message}
				</p>
				<ul className="al-bank">
					{shown.map((q) => (
						<li key={q.no}>
							{editing === q.no ? (
								<Form
									question={q}
									onSave={save}
									onCancel={() => setEditing(null)}
								/>
							) : (
								<Row
									question={q}
									onEdit={() => open(q.no)}
									onRetire={() => {
										save({ ...q, retired: !q.retired });
										setMessage(
											q.retired
												? `Q${q.no} restored.`
												: `Q${q.no} retired. It is left out of new mock exams. Find it under Retired to restore it.`,
										);
									}}
								/>
							)}
						</li>
					))}
					{!shown.length && <li className="al-empty">No questions match.</li>}
				</ul>
			</section>
		</>
	);
}

function Row({
	question: q,
	onEdit,
	onRetire,
}: {
	question: Question;
	onEdit: () => void;
	onRetire: () => void;
}) {
	return (
		<details>
			<summary>
				<span className="al-num">{q.no}</span>
				<span className="al-bank-stem">{q.stem}</span>
				<span className="al-quiet">
					{q.topic}, {q.subject}
				</span>
				{q.flag ? (
					<Verdict flag={q.flag} />
				) : (
					<span className="al-quiet">Not yet tested</span>
				)}
			</summary>
			<div className="al-bank-body">
				<ul>
					{q.choices.map((text, n) => (
						<li
							key={"ABCD"[n]}
							className={n === q.correct ? "font-semibold" : ""}
						>
							{"ABCD"[n]}. {text}
							{n === q.correct && " (correct)"}
						</li>
					))}
				</ul>
				<div className="al-actions" data-start>
					<button type="button" className={secondary} onClick={onEdit}>
						Edit
					</button>
					<button type="button" className={secondary} onClick={onRetire}>
						{q.retired ? "Restore" : "Retire"}
					</button>
					{q.flag && suggestions[q.no] && (
						<Link href={`/d/suggestions?q=${q.no}`} className="al-text-link">
							See suggested fix
						</Link>
					)}
				</div>
			</div>
		</details>
	);
}

function Form({
	question,
	onSave,
	onCancel,
}: {
	question: Question;
	onSave: (question: Question) => void;
	onCancel: () => void;
}) {
	const [draft, setDraft] = useState(question);
	const adding = !question.stem;

	function submit(e: FormEvent) {
		e.preventDefault();
		const changed =
			draft.stem !== question.stem ||
			draft.correct !== question.correct ||
			draft.choices.some((c, n) => c !== question.choices[n]);
		// Changed wording or key makes a new version, so old statistics no longer apply.
		onSave(changed ? { ...draft, flag: null } : draft);
	}

	return (
		<form
			onSubmit={submit}
			className={adding ? "al-sheet al-form mb-6" : "al-form"}
		>
			<h2>{adding ? "New question" : `Edit Q${question.no}`}</h2>
			{!adding && question.flag && (
				<p className="al-note">
					Changing the wording, choices or answer saves a new version with no
					statistics yet.
				</p>
			)}
			<div className="mt-3 grid gap-3 sm:grid-cols-2">
				<label>
					Subject
					<select
						value={draft.subject}
						onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
						className="al-input"
					>
						{subjects.map(([code, name]) => (
							<option key={code} value={code}>
								{name}
							</option>
						))}
					</select>
				</label>
				<label>
					Topic
					<input
						required
						pattern=".*\S.*"
						value={draft.topic}
						onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
						className="al-input"
					/>
				</label>
			</div>
			<label className="mt-3 block">
				Question
				<textarea
					required
					rows={2}
					value={draft.stem}
					onChange={(e) => setDraft({ ...draft, stem: e.target.value })}
					className="al-input"
				/>
			</label>
			<fieldset className="mt-3">
				<legend>Choices (select the correct one)</legend>
				{draft.choices.map((text, n) => (
					<div key={"ABCD"[n]} className="mt-2 flex items-center gap-2">
						<input
							type="radio"
							name={`correct${question.no}`}
							aria-label={`Choice ${"ABCD"[n]} is correct`}
							checked={draft.correct === n}
							onChange={() => setDraft({ ...draft, correct: n })}
						/>
						<span className="w-4">{"ABCD"[n]}.</span>
						<input
							required
							pattern=".*\S.*"
							aria-label={`Choice ${"ABCD"[n]}`}
							value={text}
							onChange={(e) =>
								setDraft({
									...draft,
									choices: draft.choices.with(n, e.target.value),
								})
							}
							className="al-input"
						/>
					</div>
				))}
			</fieldset>
			<div className="al-actions">
				<button type="button" className={secondary} onClick={onCancel}>
					Cancel
				</button>
				<button type="submit" className={primary}>
					Save
				</button>
			</div>
		</form>
	);
}
