"use client";

import { useState } from "react";
import { Mark } from "@/components/item-parts";
import { exam, items } from "@/lib/items";
import { minimum, myClass } from "@/lib/students";

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]";

const below = myClass.filter((s) => s.score < minimum);
const hardest = [...items]
	.sort((a, b) => a.difficulty - b.difficulty)
	.slice(0, 6);

export function MyStudentsScreen() {
	const [onlyBelow, setOnlyBelow] = useState(false);
	const shown = onlyBelow ? below : myClass;

	return (
		<>
			<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
				{below.length} of your {myClass.length} students are below {minimum}
			</h1>
			<p className="mt-1 text-sm text-[#6b7280]">
				{exam.subject}, your class · {exam.name} · {exam.date}
			</p>

			<fieldset className="mt-6 flex flex-wrap gap-2">
				<legend className="sr-only">Show students</legend>
				{[false, true].map((f) => (
					<button
						type="button"
						key={String(f)}
						aria-pressed={onlyBelow === f}
						onClick={() => setOnlyBelow(f)}
						className="flex cursor-pointer items-center gap-2 rounded-full border border-[#cdcdcd] px-4 py-2 text-sm transition-colors hover:bg-slate-50 aria-pressed:border-[#0c1f40] aria-pressed:bg-[#0c1f40] aria-pressed:text-white"
					>
						{f && <Mark flag="discard" />}
						{f ? `Below ${minimum}: ${below.length}` : `All ${myClass.length}`}
					</button>
				))}
			</fieldset>

			<div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
				<section className={card}>
					<h2 className="font-semibold">
						{exam.subject} scores
						<span className="ml-2 text-sm font-normal text-[#6b7280]">
							lowest first
						</span>
					</h2>
					<ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
						{shown.map((s) => (
							<li
								key={s.id}
								className={`${s.score < minimum ? "bg-[#f8d2d2]" : "bg-[#f4f4f5]"} flex h-11 items-center gap-2 rounded-xl px-3 text-sm`}
							>
								{s.score < minimum && <Mark flag="discard" size={10} />}
								<span className="truncate">{s.name}</span>
								<span className="ml-auto font-semibold tabular-nums">
									{s.score}
								</span>
							</li>
						))}
					</ul>
					<p className="mt-4 text-xs text-[#6b7280]">
						You see only your own students, in the subject you teach.
					</p>
				</section>

				<section className={card}>
					<h2 className="font-semibold">Topics to teach again</h2>
					<p className="mt-1 text-sm text-[#6b7280]">
						Questions the fewest students got right, out of all {exam.examinees}{" "}
						examinees.
					</p>
					<ul className="mt-4 space-y-3">
						{hardest.map((i) => (
							<li key={i.no} className="text-sm">
								<div className="flex justify-between gap-3">
									<span>
										{i.topic} <span className="text-[#6b7280]">Q{i.no}</span>
									</span>
									<span className="tabular-nums">
										{Math.round(i.difficulty * 100)}% correct
									</span>
								</div>
								<div className="mt-1 h-2 rounded-full bg-[#ececef]">
									<div
										className="h-full rounded-full bg-[#0c1f40]"
										style={{ width: `${i.difficulty * 100}%` }}
									/>
								</div>
								{i.flag !== "keep" && (
									<p className="mt-1 flex items-center gap-1.5 text-xs text-[#6b7280]">
										<Mark flag={i.flag} size={9} /> The question itself may be
										the problem
									</p>
								)}
							</li>
						))}
					</ul>
				</section>
			</div>
		</>
	);
}
