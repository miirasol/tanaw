"use client";

import { useState } from "react";
import { Facts, Sign, Verdict } from "@/components/parts";
import { exam, items } from "@/lib/items";
import { minimum, myClass } from "@/lib/students";

const below = myClass.filter((s) => s.score < minimum);
const hardest = [...items]
	.sort((a, b) => a.difficulty - b.difficulty)
	.slice(0, 6);

export function MyStudentsScreen() {
	const [onlyBelow, setOnlyBelow] = useState(false);
	const shown = onlyBelow ? below : myClass;

	return (
		<>
			<header className="al-head">
				<h1>
					{below.length} of your {myClass.length} students are below {minimum}
				</h1>
				<Facts
					of={{
						Subject: `${exam.subject}, your class`,
						Exam: exam.name,
						Date: exam.date,
					}}
				/>
			</header>

			<div className="al-cols">
				<section className="al-sheet">
					<fieldset className="al-filter">
						<legend className="sr-only">Show students</legend>
						{[false, true].map((f) => (
							<button
								type="button"
								key={String(f)}
								data-flag={f ? "discard" : undefined}
								aria-pressed={onlyBelow === f}
								onClick={() => setOnlyBelow(f)}
							>
								{f && <Sign flag="discard" />}
								{f
									? `Below ${minimum}: ${below.length}`
									: `All ${myClass.length}`}
							</button>
						))}
					</fieldset>
					<h2 className="al-count">{exam.subject} scores, lowest first</h2>
					<table className="al-table">
						<thead>
							<tr>
								<th scope="col">Student</th>
								<th scope="col" className="al-fig">
									Score
								</th>
								<th scope="col" className="al-verdict">
									Minimum of {minimum}
								</th>
							</tr>
						</thead>
						<tbody>
							{shown.map((s) => (
								<tr key={s.id}>
									<td className="al-name">{s.name}</td>
									<td
										className="al-fig"
										data-out={s.score < minimum || undefined}
									>
										{s.score}
									</td>
									<td className="al-verdict">
										{s.score < minimum ? (
											<Verdict flag="discard" label="Below" />
										) : (
											<span className="al-quiet">Reached</span>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
					<p className="al-note">
						You see only your own students, in the subject you teach.
					</p>
				</section>

				<section className="al-panel al-stick">
					<h2>Topics to teach again</h2>
					<p className="al-why">
						Questions the fewest students got right, out of all {exam.examinees}{" "}
						examinees.
					</p>
					<ul className="al-scores">
						{hardest.map((i) => (
							<li key={i.no}>
								<span>
									{i.topic} (Q{i.no})
								</span>
								<span className="al-score">
									<span className="al-num">
										{Math.round(i.difficulty * 100)}%
									</span>{" "}
									correct
								</span>
								<span className="al-meter">
									<span style={{ width: `${i.difficulty * 100}%` }} />
								</span>
								{i.flag !== "keep" && (
									<span className="al-warn">
										<Verdict
											flag={i.flag}
											label="The question itself may be the problem"
										/>
									</span>
								)}
							</li>
						))}
					</ul>
				</section>
			</div>
		</>
	);
}
