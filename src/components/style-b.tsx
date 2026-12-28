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

// Follows solar-portfolio: big heavy headings, soft blue-gray bands, navy pill buttons.
const navy = "oklch(26% 0.065 257)";
const heading = "font-[650] tracking-[-0.025em] leading-[1.08] text-balance";

export function StyleB() {
	const [selected, setSelected] = useState(firstProblem.no);
	const [shown, setShown] = useState<Flag | "all">("all");
	const item = items[selected - 1];
	const list = items.filter((i) => shown === "all" || i.flag === shown);
	const problems = items.length - count("keep");

	return (
		<div className="min-h-screen bg-white text-[oklch(21%_0.012_257)]">
			<header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
				<span className="text-xl font-extrabold tracking-tight">Tanaw</span>
				<span className="text-sm">
					{exam.program} · <span className="text-neutral-500">sample data</span>
				</span>
			</header>

			<div className="mx-auto max-w-6xl px-6 pt-8 pb-10">
				<h1
					className={`${heading} max-w-3xl text-[clamp(2.25rem,4.5vw,3.5rem)]`}
				>
					{problems} of {items.length} questions need your attention
				</h1>
				<p className="mt-4 text-lg text-neutral-600">
					{exam.subject}, {exam.name}. {exam.examinees} students took it on{" "}
					{exam.date}.
				</p>
				<fieldset className="mt-7 flex flex-wrap gap-3">
					<legend className="sr-only">Show questions</legend>
					{(["all", ...flags] as const).map((f) => (
						<button
							type="button"
							key={f}
							aria-pressed={shown === f}
							onClick={() => setShown(f)}
							style={
								shown === f ? { background: navy, color: "white" } : undefined
							}
							className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[oklch(96.3%_0.005_257)] px-6 text-sm font-semibold transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
						>
							{f !== "all" && <Mark flag={f} />}
							{f === "all"
								? "Everything"
								: `${count(f)} to ${flagName[f].toLowerCase()}`}
						</button>
					))}
				</fieldset>
			</div>

			<section className="bg-[oklch(96.3%_0.005_257)] py-10">
				<div className="mx-auto max-w-4xl px-6">
					<h2 className={`${heading} mb-4 text-2xl`}>
						Where each question landed
					</h2>
					<ItemChart selected={selected} onSelect={setSelected} shown={shown} />
				</div>
			</section>

			<div className="mx-auto grid max-w-6xl gap-12 px-6 py-12 lg:grid-cols-2">
				<section aria-live="polite" className="self-start lg:sticky lg:top-6">
					<p className="flex items-center gap-2 text-sm font-semibold">
						<Mark flag={item.flag} size={14} /> {flagName[item.flag]} · Question{" "}
						{item.no}, {item.topic}
					</p>
					<h2 className={`${heading} mt-3 text-3xl`}>{item.stem}</h2>
					<p className="mt-3 mb-7 text-neutral-600">{item.reasons.join(" ")}</p>
					<Choices item={item} accent={navy} />
				</section>

				<ul className="divide-y divide-black/10 border-y border-black/10">
					{list.map((i) => (
						<li key={i.no}>
							<button
								type="button"
								onClick={() => setSelected(i.no)}
								aria-pressed={i.no === selected}
								className="flex w-full cursor-pointer items-center gap-4 rounded-lg px-3 py-4 text-left hover:bg-neutral-50 aria-pressed:bg-[oklch(96.3%_0.005_257)]"
							>
								<span className="w-7 text-lg font-bold tabular-nums">
									{i.no}
								</span>
								<span className="flex-1">
									<span className="block font-semibold">{i.topic}</span>
									<span className="line-clamp-1 text-sm text-neutral-500">
										{i.stem}
									</span>
								</span>
								<Mark flag={i.flag} />
								<span className="w-14 text-sm">{flagName[i.flag]}</span>
							</button>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
