"use client";

import Link from "next/link";
import { useState } from "react";
import { ItemLedger } from "@/components/item-ledger";
import { ItemMap } from "@/components/item-map";
import { ChoiceBars, Facts, Sign, Verdict } from "@/components/parts";
import { Shell } from "@/components/shell";
import {
	count,
	exam,
	type Flag,
	firstProblem,
	flagName,
	flags,
	items,
} from "@/lib/items";
import { suggestions } from "@/lib/suggestions";

export function StyleD() {
	const [selected, setSelected] = useState(firstProblem.no);
	const [shown, setShown] = useState<Flag | "all">("all");
	const item = items[selected - 1];

	return (
		<Shell active="/d">
			<header className="al-head">
				<h1>
					{exam.subject}: {exam.name}
				</h1>
				<Facts
					of={{
						Program: exam.program,
						Date: exam.date,
						Examinees: exam.examinees,
						Questions: items.length,
					}}
				/>
			</header>

			<div className="al-cols">
				<div className="al-sheet">
					<fieldset className="al-filter">
						<legend className="sr-only">Show questions</legend>
						{(["all", ...flags] as const).map((f) => (
							<button
								type="button"
								key={f}
								data-flag={f === "all" ? undefined : f}
								aria-pressed={shown === f}
								onClick={() => setShown(f)}
							>
								{f !== "all" && <Sign flag={f} />}
								{f === "all"
									? `All ${items.length}`
									: `${flagName[f]} ${count(f)}`}
							</button>
						))}
					</fieldset>
					<ItemLedger
						selected={selected}
						onSelect={setSelected}
						shown={shown}
					/>
				</div>

				<div className="al-side-by">
					<section className="al-panel al-detail" aria-live="polite">
						<div className="al-detail-head">
							<h2>
								Question {item.no}: {item.topic}
							</h2>
							<Verdict flag={item.flag} />
						</div>
						<p className="al-stem">{item.stem}</p>
						<p className="al-why">{item.reasons.join(" ")}</p>
						<dl className="al-stats">
							<div>
								<dt>Difficulty</dt>
								<dd>{Math.round(item.difficulty * 100)}% got it right</dd>
							</div>
							<div>
								<dt>Discrimination</dt>
								<dd className="al-num">{item.discrimination.toFixed(2)}</dd>
							</div>
						</dl>
						<p className="al-note">
							Discrimination shows how much more often stronger students got it
							right than weaker ones. Keep needs 0.30 or higher.
						</p>
						<ChoiceBars item={item} />
						{suggestions[item.no] && (
							<Link
								href={`/d/suggestions?q=${item.no}`}
								className="al-btn mt-4"
							>
								See suggested fix
							</Link>
						)}
					</section>

					<section className="al-panel al-map">
						<h2>Item map</h2>
						<ItemMap selected={selected} onSelect={setSelected} shown={shown} />
					</section>
				</div>
			</div>
		</Shell>
	);
}
