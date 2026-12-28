"use client";

import { useState } from "react";
import { ChoiceBars, Sign, Verdict } from "@/components/parts";
import { sample, useBank } from "@/lib/bank";
import { flagName, type Item, items } from "@/lib/items";
import { useSaved } from "@/lib/saved";
import { type Suggestion, suggestions } from "@/lib/suggestions";

const primary = "al-btn";
const secondary = "al-btn al-btn-quiet";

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
			<header className="al-head">
				<div>
					<h1>AI suggestions</h1>
					<p className="mt-1">
						{waiting} of {queue.length} waiting for your review. Nothing changes
						in the question bank until you approve it.
					</p>
				</div>
			</header>

			<div className="al-review">
				<nav aria-label="Flagged questions" className="al-queue">
					{queue.map((i) => {
						const { status } = drafts[i.no];
						return (
							<button
								type="button"
								key={i.no}
								aria-pressed={i.no === selected}
								aria-label={`Question ${i.no}, ${flagName[i.flag]}, ${statusName[status]}${edits[i.no] ? ", unsaved changes" : ""}`}
								onClick={() => setSelected(i.no)}
							>
								<span className="al-flag" data-flag={i.flag}>
									<Sign flag={i.flag} />
								</span>
								<span className="al-num">Q{i.no}</span>
								<span className="al-queue-topic">{i.topic}</span>
								{edits[i.no] ? (
									<span className="al-status">Unsaved</span>
								) : (
									status !== "pending" && (
										<span className="al-status">{statusName[status]}</span>
									)
								)}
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
			</div>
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
		<div className="min-w-0">
			<div className="al-pair">
				<section className="al-panel">
					<div className="al-detail-head">
						<h2>Current question</h2>
						<Verdict flag={item.flag} />
					</div>
					<p className="al-stem">{item.stem}</p>
					<p className="al-why">
						{item.reasons.join(" ")} Difficulty {item.difficulty.toFixed(2)},
						discrimination {item.discrimination.toFixed(2)}.
					</p>
					<ChoiceBars item={item} stacked />
					{item.discrimination < 0 && (
						<p className="al-callout">
							<strong>Check the answer key.</strong> Weaker students got the
							marked answer more often than stronger ones.
						</p>
					)}
				</section>

				<section className="al-sheet">
					<div className="al-detail-head">
						<h2>Suggested question</h2>
						<span className="al-quiet">Not yet tested</span>
					</div>

					{edit ? (
						<textarea
							aria-label="Suggested question"
							rows={3}
							value={edit.stem}
							onChange={(e) => setEdit({ ...edit, stem: e.target.value })}
							className="al-input mt-3"
						/>
					) : (
						<p className="al-stem">{draft.stem}</p>
					)}

					{edit && <p className="al-note">Select the correct choice.</p>}
					<ul className="al-options">
						{choices.map((c) => (
							<li key={c.letter}>
								{edit && (
									<input
										type="radio"
										name="correct"
										aria-label={`Choice ${c.letter} is correct`}
										checked={c.correct}
										onChange={() => setEdit({ ...edit, correct: c.index })}
									/>
								)}
								<span>{c.letter}.</span>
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
										className="al-input"
									/>
								) : (
									<span className={c.correct ? "font-semibold" : ""}>
										{c.text}
										{c.correct && " (correct)"}
									</span>
								)}
							</li>
						))}
					</ul>

					<p className="al-callout">
						<strong>What changed:</strong> {draft.changes}
					</p>
				</section>
			</div>

			<div className="al-actions">
				<p aria-live="polite">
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
							className={primary}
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
		</div>
	);
}
