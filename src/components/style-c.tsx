"use client";

import { useState } from "react";
import { Choices, ItemChart, Mark } from "@/components/item-parts";
import { count, exam, firstProblem, flagName, flags, items } from "@/lib/items";

// "Lookout": a deep pine workbench. The whole exam stays visible as a strip of tiles.
const tint = {
	keep: "bg-[#dcefdc]",
	revise: "bg-[#ffe9b8]",
	discard: "bg-[#f8d2d2]",
};

export function StyleC() {
	const [selected, setSelected] = useState(firstProblem.no);
	const item = items[selected - 1];

	return (
		<div className="min-h-screen bg-[#e9efec] text-[#10261f] lg:grid lg:grid-cols-[15rem_1fr]">
			<aside className="flex flex-col gap-8 bg-[#0f3d32] p-6 text-[#e6f2ec]">
				<span className="text-2xl font-bold">Tanaw</span>
				<nav className="flex gap-1 text-sm lg:flex-col">
					<span className="px-3 py-2 opacity-75">Question bank</span>
					<span
						className="rounded-lg bg-[#f2b134] px-3 py-2 font-bold text-[#10261f]"
						aria-current="page"
					>
						Item analysis
					</span>
					<span className="px-3 py-2 opacity-75">AI suggestions</span>
				</nav>
				<p className="text-xs opacity-75 lg:mt-auto">
					{exam.program}
					<br />
					Sample data only
				</p>
			</aside>

			<main className="min-w-0 p-5 lg:p-8">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className="text-3xl font-bold tracking-tight">
							{exam.subject} · {exam.name}
						</h1>
						<p className="text-sm text-[#43594f]">
							{exam.date} · {exam.examinees} examinees
						</p>
					</div>
					<ul className="flex gap-5 text-sm">
						{flags.map((f) => (
							<li key={f} className="flex items-center gap-2">
								<Mark flag={f} />
								<strong className="text-lg tabular-nums">{count(f)}</strong>{" "}
								{flagName[f].toLowerCase()}
							</li>
						))}
					</ul>
				</div>

				<fieldset className="mt-5 grid grid-cols-6 gap-1.5 rounded-2xl bg-white p-3 sm:grid-cols-12">
					<legend className="sr-only">All questions in exam order</legend>
					{items.map((i) => (
						<button
							type="button"
							key={i.no}
							aria-pressed={i.no === selected}
							aria-label={`Question ${i.no}, ${flagName[i.flag]}`}
							onClick={() => setSelected(i.no)}
							className={`${tint[i.flag]} flex h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg font-bold tabular-nums transition-transform hover:-translate-y-0.5 aria-pressed:outline-3 aria-pressed:outline-[#0f3d32]`}
						>
							{i.no}
							<Mark flag={i.flag} size={10} />
						</button>
					))}
				</fieldset>

				<div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.1fr]">
					<section aria-live="polite" className="rounded-2xl bg-white p-6">
						<div className={`${tint[item.flag]} rounded-xl p-4`}>
							<p className="flex items-center gap-2 font-bold">
								<Mark flag={item.flag} size={14} /> {flagName[item.flag]}{" "}
								question {item.no}
							</p>
							<p className="mt-1 text-sm">{item.reasons.join(" ")}</p>
						</div>
						<p className="mt-5 text-sm text-[#43594f]">{item.topic}</p>
						<p className="mt-1 mb-5 text-xl leading-snug font-bold">
							{item.stem}
						</p>
						<Choices item={item} accent="#0f3d32" />
					</section>

					<section className="rounded-2xl bg-white p-5">
						<h2 className="mb-3 font-bold">Item map</h2>
						<ItemChart selected={selected} onSelect={setSelected} shown="all" />
					</section>
				</div>
			</main>
		</div>
	);
}
