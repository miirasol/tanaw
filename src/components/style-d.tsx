"use client";

import Link from "next/link";
import { useState } from "react";
import { Choices, ItemChart, Mark } from "@/components/item-parts";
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

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]";
const tint = {
	keep: "bg-[#dcefdc]",
	revise: "bg-[#ffe9b8]",
	discard: "bg-[#f8d2d2]",
};
const pill =
	"rounded-full border px-4 py-2 text-sm cursor-pointer transition-colors";

export function StyleD() {
	const [selected, setSelected] = useState(firstProblem.no);
	const [shown, setShown] = useState<Flag | "all">("all");
	const item = items[selected - 1];

	return (
		<Shell active="/d">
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
						{f === "all" ? `All ${items.length}` : `${flagName[f]} ${count(f)}`}
					</button>
				))}
			</fieldset>

			<fieldset
				className={`${card} mt-5 grid grid-cols-6 gap-1.5 p-3 sm:grid-cols-12`}
			>
				<legend className="sr-only">All questions in exam order</legend>
				{items.map((i) => (
					<button
						type="button"
						key={i.no}
						aria-pressed={i.no === selected}
						aria-label={`Question ${i.no}, ${flagName[i.flag]}`}
						onClick={() => setSelected(i.no)}
						className={`${tint[i.flag]} ${shown === "all" || shown === i.flag ? "" : "opacity-25"} flex h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl font-semibold tabular-nums transition-transform hover:-translate-y-0.5 aria-pressed:outline-3 aria-pressed:outline-[#0c1f40]`}
					>
						{i.no}
						<Mark flag={i.flag} size={10} />
					</button>
				))}
			</fieldset>

			<div className="mt-4 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
				<section className={`${card} p-5`} aria-live="polite">
					<div className="flex items-center justify-between">
						<span className="rounded-md bg-[#f4f4f5] px-2.5 py-1 text-xs text-[#6b7280]">
							Q{item.no} · {item.topic}
						</span>
						<span className="flex items-center gap-1.5 rounded-full border border-[#cdcdcd] px-3 py-1 text-sm">
							<Mark flag={item.flag} /> {flagName[item.flag]}
						</span>
					</div>
					<p className="mt-4 text-lg leading-snug font-semibold">{item.stem}</p>
					<p className="mt-2 text-sm text-[#6b7280]">
						{item.reasons.join(" ")}
					</p>
					<dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#f8f9fb] p-3 text-sm">
						<div>
							<dt className="text-xs">Difficulty</dt>
							<dd className="font-semibold tabular-nums">
								{Math.round(item.difficulty * 100)}% got it right
							</dd>
						</div>
						<div>
							<dt className="text-xs">Discrimination</dt>
							<dd className="font-semibold tabular-nums">
								{item.discrimination.toFixed(2)}
							</dd>
						</div>
					</dl>
					<p className="mt-2 mb-5 text-xs text-[#6b7280]">
						Discrimination shows how much more often stronger students got it
						right than weaker ones. Keep needs 0.30 or higher.
					</p>
					<Choices item={item} accent="#0c1f40" />
					{suggestions[item.no] && (
						<Link
							href={`/d/suggestions?q=${item.no}`}
							className="mt-5 inline-block rounded-full bg-[#0c1f40] px-5 py-2 text-sm font-medium text-white hover:bg-[#1b3260]"
						>
							See suggested fix
						</Link>
					)}
				</section>

				<section className={`${card} p-5`}>
					<h2 className="mb-3 font-semibold">Item map</h2>
					<ItemChart selected={selected} onSelect={setSelected} shown={shown} />
				</section>
			</div>
		</Shell>
	);
}
