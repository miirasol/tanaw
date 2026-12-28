"use client";

import { useState } from "react";
import { Choices, ItemChart, Mark } from "@/components/item-parts";
import {
	count,
	exam,
	type Flag,
	firstProblem,
	flagName,
	flags,
	items,
} from "@/lib/items";

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]";
const pill =
	"rounded-full border px-4 py-2 text-sm cursor-pointer transition-colors";

export function StyleA() {
	const [selected, setSelected] = useState(firstProblem.no);
	const [shown, setShown] = useState<Flag | "all">("all");
	const item = items[selected - 1];
	const list = items.filter((i) => shown === "all" || i.flag === shown);

	return (
		<div className="min-h-screen bg-white pb-16 text-[#191615]">
			<header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e0e4] px-6 py-4">
				<span className="text-xl font-bold text-[#0c1f40]">Tanaw</span>
				<nav className="flex gap-6 text-sm text-[#6b7280]">
					<span>Question bank</span>
					<span className="font-semibold text-[#0c1f40]" aria-current="page">
						Item analysis
					</span>
					<span>AI suggestions</span>
				</nav>
				<span className="rounded-full bg-[#f4f4f5] px-3 py-1 text-xs">
					Sample data
				</span>
			</header>

			<main className="mx-auto max-w-6xl px-6 pt-8">
				<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
					{exam.subject}: {exam.name}
				</h1>
				<p className="mt-1 text-sm text-[#6b7280]">
					{exam.program} · {exam.date} · {exam.examinees} examinees ·{" "}
					{items.length} questions
				</p>

				<fieldset className="mt-6 flex flex-wrap gap-2">
					<legend className="sr-only">Show questions</legend>
					{(["all", ...flags] as const).map((f) => (
						<button
							type="button"
							key={f}
							aria-pressed={shown === f}
							onClick={() => setShown(f)}
							className={`${pill} flex items-center gap-2 ${shown === f ? "border-[#0c1f40] bg-[#0c1f40] text-white" : "border-[#cdcdcd] hover:bg-slate-50"}`}
						>
							{f !== "all" && <Mark flag={f} />}
							{f === "all"
								? `All ${items.length}`
								: `${flagName[f]} ${count(f)}`}
						</button>
					))}
				</fieldset>

				<div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
					<section className={`${card} p-5`}>
						<h2 className="mb-3 font-semibold">Item map</h2>
						<ItemChart
							selected={selected}
							onSelect={setSelected}
							shown={shown}
						/>
					</section>

					<section className={`${card} p-5`} aria-live="polite">
						<div className="flex items-center justify-between">
							<span className="rounded-md bg-[#f4f4f5] px-2.5 py-1 text-xs text-[#6b7280]">
								Q{item.no} · {item.topic}
							</span>
							<span className="flex items-center gap-1.5 rounded-full border border-[#cdcdcd] px-3 py-1 text-sm">
								<Mark flag={item.flag} /> {flagName[item.flag]}
							</span>
						</div>
						<p className="mt-4 text-lg leading-snug font-semibold">
							{item.stem}
						</p>
						<p className="mt-2 mb-5 text-sm text-[#6b7280]">
							{item.reasons.join(" ")}
						</p>
						<Choices item={item} accent="#0c1f40" />
					</section>
				</div>

				<h2 className="mt-10 mb-3 font-semibold">Questions</h2>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{list.map((i) => (
						<button
							type="button"
							key={i.no}
							onClick={() => {
								setSelected(i.no);
								window.scrollTo({ top: 0, behavior: "smooth" });
							}}
							className={`${card} cursor-pointer p-4 text-left transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] ${i.no === selected ? "border-[#0c1f40]" : ""}`}
						>
							<span className="flex items-center gap-2 text-xs text-[#6b7280]">
								<Mark flag={i.flag} /> Q{i.no} · {i.topic}
							</span>
							<span className="mt-2 line-clamp-2 block text-sm">{i.stem}</span>
						</button>
					))}
				</div>
			</main>
		</div>
	);
}
