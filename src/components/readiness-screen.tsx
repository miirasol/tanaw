"use client";

import { useState } from "react";
import { Mark } from "@/components/item-parts";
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

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]";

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
			<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
				<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
					{headline}
				</h1>
				<span className="flex items-center gap-1.5 rounded-full border border-[#cdcdcd] px-3 py-1 text-sm">
					<Mark flag={riskMark[me.risk]} /> {riskName[me.risk]}
				</span>
			</div>
			<p className="mt-1 text-sm text-[#6b7280]">
				{me.name} · {exam.name}, all subjects · {exam.date}
			</p>
			<p className="mt-2 max-w-prose text-sm text-[#6b7280]">{riskRule}</p>

			<section className={`${card} mt-6`}>
				<h2 className="font-semibold">Review these first</h2>
				<div className="mt-3 grid gap-3 sm:grid-cols-2">
					{weakest.map((w) => (
						<div key={w.code} className="rounded-xl bg-[#ffe9b8] p-4">
							<div className="flex items-baseline justify-between gap-3">
								<h3 className="font-semibold">{w.name}</h3>
								<span className="text-xl font-semibold tabular-nums">
									{w.score}
								</span>
							</div>
							<p className="mt-1 text-sm">Most missed: {w.topics.join(", ")}</p>
						</div>
					))}
				</div>
			</section>

			<div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
				<section className={card}>
					<h2 className="font-semibold">Your scores</h2>
					<ul className="mt-1 mb-4 space-y-1 text-sm text-[#6b7280]">
						{me.reasons.map((r) => (
							<li key={r}>{r}</li>
						))}
					</ul>
					<SubjectScores scores={me.scores} />
				</section>

				<section className={card}>
					<h2 className="font-semibold">Set a goal for the next mock exam</h2>
					<p className="mt-1 text-sm text-[#6b7280]">
						Move a slider to see what a higher score would do.
					</p>
					<div
						aria-live="polite"
						className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#e8edf6] p-4"
					>
						<span>
							<span className="block text-xs">Average</span>
							<span className="text-3xl font-bold text-[#0c1f40] tabular-nums">
								{goal.average.toFixed(1)}
							</span>
						</span>
						<span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm">
							<Mark flag={riskMark[goal.risk]} /> {riskName[goal.risk]}
						</span>
					</div>
					<p aria-live="polite" className="mt-2 text-sm">
						{goal.reasons.join(" ")}
					</p>
					<ul className="mt-4 space-y-3">
						{subjects.map(([code, name], i) => (
							<li key={code}>
								<label className="block text-sm">
									<span className="flex justify-between gap-3">
										{name}
										<span className="tabular-nums">
											{goals[i] !== me.scores[i] && (
												<span className="text-[#6b7280]">
													{me.scores[i]} →{" "}
												</span>
											)}
											{goals[i] < minimum && (
												<span className="mr-1 inline-block">
													<Mark flag="discard" size={9} />
													<span className="sr-only">Below minimum</span>
												</span>
											)}
											<strong>{goals[i]}</strong>
										</span>
									</span>
									<input
										type="range"
										min={40}
										max={100}
										value={goals[i]}
										onChange={(e) =>
											setGoals(goals.with(i, Number(e.target.value)))
										}
										className="mt-1 w-full cursor-pointer accent-[#0c1f40]"
									/>
								</label>
							</li>
						))}
					</ul>
					<div className="mt-4 flex items-center justify-between gap-3">
						<p className="text-xs text-[#6b7280]">
							To pass: average of {passing}, no subject below {minimum}. This is
							a guide, not a guarantee.
						</p>
						<button
							type="button"
							disabled={!changed}
							onClick={() => setGoals(me.scores)}
							className="shrink-0 cursor-pointer rounded-full border border-[#cdcdcd] px-4 py-1.5 text-sm hover:bg-slate-50 disabled:cursor-default disabled:opacity-40"
						>
							Reset
						</button>
					</div>
				</section>
			</div>
		</>
	);
}
