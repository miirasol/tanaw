"use client";

import { useState } from "react";
import { Facts, Sign, Verdict } from "@/components/parts";
import { SubjectScores } from "@/components/subject-scores";
import { exam } from "@/lib/items";
import {
	assess,
	me,
	minimum,
	passing,
	riskMark,
	riskName,
	riskRule,
	subjects,
	weakTopics,
} from "@/lib/students";

const short = me.scores.filter((s) => s < minimum).length;
const headline =
	me.average < passing
		? `You are ${(passing - me.average).toFixed(1)} points from passing`
		: short
			? `Your average passes, but ${short} ${short > 1 ? "subjects are" : "subject is"} below ${minimum}`
			: "You would pass on this mock exam";

const weakest = subjects
	.map(([code, name], i) => ({
		code,
		name,
		score: me.scores[i],
		topics: weakTopics[i],
	}))
	.sort((a, b) => a.score - b.score)
	.slice(0, 2);

export function ReadinessScreen() {
	const [goals, setGoals] = useState(me.scores);
	const goal = assess(goals);
	const changed = goals.some((g, i) => g !== me.scores[i]);

	return (
		<>
			<header className="al-head">
				<div>
					<h1>{headline}</h1>
					<p className="mt-2">
						<Verdict flag={riskMark[me.risk]} label={riskName[me.risk]} />
					</p>
				</div>
				<Facts
					of={{
						Student: me.name,
						Exam: `${exam.name}, all subjects`,
						Date: exam.date,
					}}
				/>
			</header>
			<p className="al-rule">{riskRule}</p>

			<section className="al-strip">
				<h2>Review these first</h2>
				<div className="al-first">
					{weakest.map((w) => (
						<div key={w.code}>
							<h3>{w.name}</h3>
							<span className="al-num">{w.score}</span>
							<p>Most missed: {w.topics.join(", ")}</p>
						</div>
					))}
				</div>
			</section>

			<div className="al-cols" data-even>
				<section className="al-panel">
					<h2>Your scores</h2>
					<ul className="al-why">
						{me.reasons.map((r) => (
							<li key={r}>{r}</li>
						))}
					</ul>
					<SubjectScores scores={me.scores} />
				</section>

				<section className="al-sheet">
					<h2>Set a goal for the next mock exam</h2>
					<p className="al-why">
						Move a slider to see what a higher score would do.
					</p>
					<div aria-live="polite" className="al-goal">
						<span>
							Average <b className="al-num">{goal.average.toFixed(1)}</b>
						</span>
						<Verdict flag={riskMark[goal.risk]} label={riskName[goal.risk]} />
					</div>
					<p aria-live="polite" className="al-goal-why">
						{goal.reasons.join(" ")}
					</p>
					<ul>
						{subjects.map(([code, name], i) => (
							<li key={code}>
								<label className="al-slider">
									<span>{name}</span>
									<span
										className="al-score"
										data-flag={goals[i] < minimum ? "discard" : undefined}
									>
										{goals[i] !== me.scores[i] && (
											<span className="al-quiet">was {me.scores[i]}</span>
										)}
										{goals[i] < minimum && (
											<>
												<Sign flag="discard" />
												<span className="sr-only">Below minimum</span>
											</>
										)}
										<b className="al-num">{goals[i]}</b>
									</span>
									<input
										type="range"
										min={40}
										max={100}
										value={goals[i]}
										onChange={(e) =>
											setGoals(goals.with(i, Number(e.target.value)))
										}
									/>
								</label>
							</li>
						))}
					</ul>
					<div className="al-actions">
						<p className="al-note">
							To pass: average of {passing}, no subject below {minimum}. This is
							a guide, not a guarantee.
						</p>
						<button
							type="button"
							disabled={!changed}
							onClick={() => setGoals(me.scores)}
							className="al-btn al-btn-quiet"
						>
							Reset
						</button>
					</div>
				</section>
			</div>
		</>
	);
}
