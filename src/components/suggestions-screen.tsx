"use client";

import { useState } from "react";
import { Choices, Mark } from "@/components/item-parts";
import { sample, useBank } from "@/lib/bank";
import { flagName, type Item, items } from "@/lib/items";
import { useSaved } from "@/lib/saved";
import { type Suggestion, suggestions } from "@/lib/suggestions";

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]";
const button =
	"rounded-full border px-5 py-2 text-sm font-medium cursor-pointer transition-colors";
const primary = `${button} border-[#0c1f40] bg-[#0c1f40] text-white hover:bg-[#1b3260]`;
const secondary = `${button} border-[#cdcdcd] hover:bg-slate-50`;
const field =
	"w-full rounded-lg border border-[#cdcdcd] px-3 py-2 text-sm outline-[#0c1f40]";

const queue = items.filter((item) => suggestions[item.no]);

type Draft = Suggestion & {
	correct: number; // index into choices
	status: "pending" | "approved" | "rejected";
};

const initialDrafts: Record<number, Draft> = Object.fromEntries(
	queue.map((i) => [
		i.no,
		{ ...suggestions[i.no], correct: 0, status: "pending" as const },
	]),
);

/** The suggested choices in the same positions as the old ones. */
function arrange(item: Item, draft: Draft) {
	let wrong = 1;
	return item.choices.map((c) => {
		const index = c.correct ? 0 : wrong++;
		return {
			letter: c.letter,
			index,
			text: draft.choices[index],
			correct: index === draft.correct,
		};
	});
}

const statusName = {
	pending: "To review",
	approved: "Approved",
	rejected: "Rejected",
};

export function SuggestionsScreen({ start }: { start?: number }) {
	const [selected, setSelected] = useState(
		queue.find((i) => i.no === start)?.no ?? queue[0].no,
	);
	const [drafts, setDrafts] = useSaved("drafts", initialDrafts);
	const [bank, setBank] = useBank();

	// Approving puts the new version in the question bank; undoing puts the old one back.
	function change(item: Item, draft: Draft) {
		setDrafts({ ...drafts, [item.no]: draft });
		const choices = arrange(item, draft);
		const version =
			draft.status === "approved"
				? {
						stem: draft.stem,
						choices: choices.map((c) => c.text),
						correct: choices.findIndex((c) => c.correct),
						flag: null,
					}
				: drafts[item.no].status === "approved"
					? sample[item.no - 1]
					: null;
		if (version)
			setBank(
				bank.map((q) =>
					q.no === item.no ? { ...q, ...version, retired: q.retired } : q,
				),
			);
	}
	// Unsaved typing, kept per question until it is saved or cancelled.
	const [edits, setEdits] = useState<Record<number, Draft | null>>({});
	const item = items[selected - 1];
	const waiting = queue.filter((i) => drafts[i.no].status === "pending").length;

	return (
		<>
			<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
				AI suggestions
			</h1>
			<p className="mt-1 text-sm text-[#6b7280]">
				{waiting} of {queue.length} waiting for your review. Nothing changes in
				the question bank until you approve it.
			</p>

			<nav aria-label="Flagged questions" className="mt-6 flex flex-wrap gap-2">
				{queue.map((i) => {
					const { status } = drafts[i.no];
					return (
						<button
							type="button"
							key={i.no}
							aria-pressed={i.no === selected}
							aria-label={`Question ${i.no}, ${flagName[i.flag]}, ${statusName[status]}${edits[i.no] ? ", unsaved changes" : ""}`}
							onClick={() => setSelected(i.no)}
							className={`${secondary} flex items-center gap-2 tabular-nums aria-pressed:border-[#0c1f40] aria-pressed:bg-[#0c1f40] aria-pressed:text-white`}
						>
							<Mark flag={i.flag} /> Q{i.no}
							{status === "approved" && <span aria-hidden="true">✓</span>}
							{status === "rejected" && <span aria-hidden="true">✕</span>}
							{edits[i.no] && <span className="text-xs italic">unsaved</span>}
						</button>
					);
				})}
			</nav>

			<Review
				key={item.no}
				item={item}
				draft={drafts[item.no]}
				edit={edits[item.no] ?? null}
				onEdit={(edit) => setEdits({ ...edits, [item.no]: edit })}
				onChange={(draft) => change(item, draft)}
			/>
		</>
	);
}

function Review({
	item,
	draft,
	edit,
	onChange,
	onEdit: setEdit,
}: {
	item: Item;
	draft: Draft;
	onChange: (draft: Draft) => void;
	edit: Draft | null;
	onEdit: (edit: Draft | null) => void;
}) {
	const shown = edit ?? draft;
	const choices = arrange(item, shown);
	const empty = [shown.stem, ...shown.choices].some((t) => !t.trim());
	return (
		<>
			<div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
				<section className={card}>
					<div className="flex items-center justify-between">
						<h2 className="font-semibold">Current question</h2>
						<span className="flex items-center gap-1.5 text-sm">
							<Mark flag={item.flag} /> {flagName[item.flag]}
						</span>
					</div>
					<p className="mt-4 text-lg leading-snug font-semibold">{item.stem}</p>
					<p className="mt-2 mb-5 text-sm text-[#6b7280]">
						{item.reasons.join(" ")} Difficulty {item.difficulty.toFixed(2)},
						discrimination {item.discrimination.toFixed(2)}.
					</p>
					<Choices item={item} accent="#0c1f40" />
					{item.discrimination < 0 && (
						<p className="mt-5 rounded-xl bg-[#ffe9b8] p-3 text-sm">
							<strong>Check the answer key.</strong> Weaker students got the
							marked answer more often than stronger ones.
						</p>
					)}
				</section>

				<section className={`${card} border-[#0c1f40]`}>
					<div className="flex items-center justify-between">
						<h2 className="font-semibold">Suggested question</h2>
						<span className="rounded-full bg-[#f4f4f5] px-3 py-1 text-xs">
							Not yet tested
						</span>
					</div>

					{edit ? (
						<textarea
							aria-label="Suggested question"
							rows={3}
							value={edit.stem}
							onChange={(e) => setEdit({ ...edit, stem: e.target.value })}
							className={`${field} mt-4`}
						/>
					) : (
						<p className="mt-4 text-lg leading-snug font-semibold">
							{draft.stem}
						</p>
					)}

					{edit && (
						<p className="mt-4 text-sm text-[#6b7280]">
							Select the correct choice.
						</p>
					)}
					<ul className="mt-4 space-y-2">
						{choices.map((c) => (
							<li key={c.letter} className="flex items-center gap-2 text-sm">
								{edit && (
									<input
										type="radio"
										name="correct"
										aria-label={`Choice ${c.letter} is correct`}
										checked={c.correct}
										onChange={() => setEdit({ ...edit, correct: c.index })}
										className="size-4 shrink-0 accent-[#0c1f40]"
									/>
								)}
								<span className="w-5">{c.letter}.</span>
								{edit ? (
									<input
										aria-label={`Choice ${c.letter}`}
										value={c.text}
										onChange={(e) =>
											setEdit({
												...edit,
												choices: edit.choices.with(c.index, e.target.value),
											})
										}
										className={field}
									/>
								) : (
									<span className={c.correct ? "font-semibold" : ""}>
										{c.text}
									</span>
								)}
								{!edit && c.correct && (
									<span className="text-xs">(correct)</span>
								)}
							</li>
						))}
					</ul>

					<p className="mt-5 rounded-xl bg-[#f4f4f5] p-3 text-sm">
						<strong>What changed:</strong> {draft.changes}
					</p>
				</section>
			</div>

			<div className="mt-5 flex flex-wrap items-center justify-end gap-2">
				<p aria-live="polite" className="mr-auto text-sm text-[#6b7280]">
					{draft.status === "approved" &&
						"Approved. The question bank now has this new version, not yet tested."}
					{draft.status === "rejected" &&
						"Rejected. The current question stays as it is."}
				</p>
				{edit ? (
					<>
						<button
							type="button"
							className={secondary}
							onClick={() => setEdit(null)}
						>
							Cancel
						</button>
						<button
							type="button"
							className={`${primary} disabled:cursor-default disabled:opacity-40`}
							disabled={empty}
							onClick={() => {
								onChange(edit);
								setEdit(null);
							}}
						>
							Save
						</button>
					</>
				) : draft.status === "pending" ? (
					<>
						<button
							type="button"
							className={secondary}
							onClick={() => onChange({ ...draft, status: "rejected" })}
						>
							Reject
						</button>
						<button
							type="button"
							className={secondary}
							onClick={() => setEdit(draft)}
						>
							Edit
						</button>
						<button
							type="button"
							className={primary}
							onClick={() => onChange({ ...draft, status: "approved" })}
						>
							Approve
						</button>
					</>
				) : (
					<button
						type="button"
						className={secondary}
						onClick={() => onChange({ ...draft, status: "pending" })}
					>
						Undo
					</button>
				)}
			</div>
		</>
	);
}
