"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Mark } from "@/components/item-parts";
import { type Question, useBank } from "@/lib/bank";
import { flagName, flags } from "@/lib/items";
import { auditing, subjects } from "@/lib/students";
import { suggestions } from "@/lib/suggestions";

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]";
const button =
	"rounded-full border px-5 py-2 text-sm font-medium cursor-pointer transition-colors";
const primary = `${button} border-[#0c1f40] bg-[#0c1f40] text-white hover:bg-[#1b3260]`;
const secondary = `${button} border-[#cdcdcd] hover:bg-slate-50`;
const field =
	"mt-1 w-full rounded-lg border border-[#cdcdcd] bg-white px-3 py-2 text-sm font-normal outline-[#0c1f40]";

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
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
						Question bank
					</h1>
					<p className="mt-1 text-sm text-[#6b7280]">
						{questions.filter((q) => !q.retired).length} questions ·{" "}
						{subjects[auditing][1]}
					</p>
				</div>
				<button type="button" className={primary} onClick={() => open("new")}>
					Add question
				</button>
			</div>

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

			<div className="mt-6 flex flex-wrap items-center gap-2">
				<fieldset className="flex flex-wrap gap-2">
					<legend className="sr-only">Show questions</legend>
					{filters.map((f) => (
						<button
							type="button"
							key={f}
							aria-pressed={filter === f}
							onClick={() => setFilter(f)}
							className={`${secondary} flex items-center gap-2 aria-pressed:border-[#0c1f40] aria-pressed:bg-[#0c1f40] aria-pressed:text-white`}
						>
							{f !== "all" && f !== "new" && f !== "retired" && (
								<Mark flag={f} />
							)}
							{filterName(f)} {questions.filter((q) => matches(q, f)).length}
						</button>
					))}
				</fieldset>
				<input
					type="search"
					aria-label="Search questions"
					placeholder="Search questions"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					className="w-full rounded-full border border-[#cdcdcd] px-4 py-2 text-sm outline-[#0c1f40] sm:ml-auto sm:w-64"
				/>
			</div>

			<p aria-live="polite" className="mt-3 text-sm font-medium text-[#0b6b0b]">
				{message}
			</p>

			<ul className={`${card} mt-2 divide-y divide-[#e0e0e4]`}>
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
				{!shown.length && (
					<li className="p-5 text-sm text-[#6b7280]">No questions match.</li>
				)}
			</ul>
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
		<details className="group">
			<summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-4 hover:bg-slate-50 sm:flex-nowrap">
				<span className="w-9 text-sm font-semibold tabular-nums">Q{q.no}</span>
				<span className="order-last w-full text-sm sm:order-none sm:w-auto sm:flex-1">
					{q.stem}
					<span className="block text-xs text-[#6b7280]">
						{q.subject} · {q.topic}
					</span>
				</span>
				<span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full border border-[#cdcdcd] px-3 py-1 text-xs">
					{q.flag && <Mark flag={q.flag} size={10} />}
					{q.flag ? flagName[q.flag] : "Not yet tested"}
				</span>
			</summary>
			<div className="px-4 pb-4 sm:pl-[4.25rem]">
				<ul className="space-y-1 text-sm">
					{q.choices.map((text, n) => (
						<li
							key={"ABCD"[n]}
							className={n === q.correct ? "font-semibold" : ""}
						>
							{"ABCD"[n]}. {text}
							{n === q.correct && (
								<span className="ml-1.5 text-xs">(correct)</span>
							)}
						</li>
					))}
				</ul>
				<div className="mt-3 flex flex-wrap items-center gap-3">
					<button type="button" className={secondary} onClick={onEdit}>
						Edit
					</button>
					<button type="button" className={secondary} onClick={onRetire}>
						{q.retired ? "Restore" : "Retire"}
					</button>
					{q.flag && suggestions[q.no] && (
						<Link
							href={`/d/suggestions?q=${q.no}`}
							className="text-sm font-medium text-[#0c1f40] underline"
						>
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
			className={
				adding ? `${card} mt-6 border-[#0c1f40] p-5` : "bg-[#f8f9fb] p-4"
			}
		>
			<h2 className="font-semibold">
				{adding ? "New question" : `Edit Q${question.no}`}
			</h2>
			{!adding && question.flag && (
				<p className="mt-1 text-sm text-[#6b7280]">
					Changing the wording, choices or answer saves a new version with no
					statistics yet.
				</p>
			)}
			<div className="mt-3 grid gap-3 sm:grid-cols-2">
				<label className="text-sm font-medium">
					Subject
					<select
						value={draft.subject}
						onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
						className={field}
					>
						{subjects.map(([code, name]) => (
							<option key={code} value={code}>
								{name}
							</option>
						))}
					</select>
				</label>
				<label className="text-sm font-medium">
					Topic
					<input
						required
						pattern=".*\S.*"
						value={draft.topic}
						onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
						className={field}
					/>
				</label>
			</div>
			<label className="mt-3 block text-sm font-medium">
				Question
				<textarea
					required
					rows={2}
					value={draft.stem}
					onChange={(e) => setDraft({ ...draft, stem: e.target.value })}
					className={field}
				/>
			</label>
			<fieldset className="mt-3">
				<legend className="text-sm font-medium">
					Choices (select the correct one)
				</legend>
				{draft.choices.map((text, n) => (
					<div key={"ABCD"[n]} className="mt-2 flex items-center gap-2 text-sm">
						<input
							type="radio"
							name={`correct${question.no}`}
							aria-label={`Choice ${"ABCD"[n]} is correct`}
							checked={draft.correct === n}
							onChange={() => setDraft({ ...draft, correct: n })}
							className="size-4 shrink-0 accent-[#0c1f40]"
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
							className={`${field} mt-0`}
						/>
					</div>
				))}
			</fieldset>
			<div className="mt-4 flex justify-end gap-2">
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
