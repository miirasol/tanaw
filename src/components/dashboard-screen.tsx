"use client";

import { useState } from "react";
import { Mark } from "@/components/item-parts";
import { SubjectScores } from "@/components/subject-scores";
import { exam } from "@/lib/items";
import {
	minimum,
	type Risk,
	riskMark,
	riskName,
	riskRule,
	risks,
	type Student,
	students,
	subjects,
} from "@/lib/students";

const card =
	"rounded-[20px] border border-[#e0e0e4] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]";
const tint: Record<Risk, string> = {
	high: "bg-[#f8d2d2]",
	medium: "bg-[#ffe9b8]",
	low: "bg-[#dcefdc]",
};

const byAverage = [...students].sort((a, b) => a.average - b.average);
const count = (risk: Risk) => students.filter((s) => s.risk === risk).length;
const batch = subjects.map(([code, name], i) => ({
	code,
	name,
	below: students.filter((s) => s.scores[i] < minimum).length,
}));

export function DashboardScreen() {
	const [selected, setSelected] = useState(byAverage[0].id);
	const [risk, setRisk] = useState<Risk | "all">("all");
	const [subject, setSubject] = useState<number | null>(null);
	const matches = (s: Student) =>
		(risk === "all" || s.risk === risk) &&
		(subject === null || s.scores[subject] < minimum);
	const shown = byAverage.filter(matches);
	// Keep the detail card on a student who is still in the list.
	const student = shown.find((s) => s.id === selected) ?? shown[0];

	return (
		<>
			<h1 className="text-3xl font-bold tracking-tight text-[#0c1f40]">
				{count("high")} of {students.length} students would fail now
			</h1>
			<p className="mt-1 text-sm text-[#6b7280]">
				{exam.program} · {exam.name}, all subjects · {exam.date}
			</p>
			<p className="mt-2 max-w-prose text-sm text-[#6b7280]">{riskRule}</p>

			<fieldset className="mt-6 flex flex-wrap gap-2">
				<legend className="sr-only">Show students by standing</legend>
				{(["all", ...risks] as const).map((r) => (
					<button
						type="button"
						key={r}
						aria-pressed={risk === r}
						onClick={() => setRisk(r)}
						className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${risk === r ? "border-[#0c1f40] bg-[#0c1f40] text-white" : "border-[#cdcdcd] hover:bg-slate-50"}`}
					>
						{r !== "all" && <Mark flag={riskMark[r]} />}
						{r === "all"
							? `All ${students.length}`
							: `${riskName[r]} ${count(r)}`}
					</button>
				))}
			</fieldset>

			<fieldset className={`${card} mt-5 px-5 pt-4 pb-5`}>
				<legend className="sr-only">Show students by weak subject</legend>
				<h2 className="font-semibold">
					Students below the {minimum} minimum, by subject
				</h2>
				<div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
					{batch.map((b, i) => (
						<button
							type="button"
							key={b.code}
							title={b.name}
							aria-pressed={subject === i}
							aria-label={`${b.name}: ${b.below} students below ${minimum}`}
							onClick={() => setSubject(subject === i ? null : i)}
							className="-mx-2 cursor-pointer rounded-xl p-2 text-left hover:bg-slate-50 aria-pressed:bg-[#e8edf6] aria-pressed:outline-2 aria-pressed:outline-[#0c1f40]"
						>
							<span className="flex items-baseline justify-between">
								<span className="text-sm">{b.code}</span>
								<span className="text-xl font-semibold tabular-nums">
									{b.below}
								</span>
							</span>
							<span className="mt-1.5 block h-2 rounded-full bg-[#ececef]">
								<span
									className="block h-full rounded-full bg-[#0c1f40]"
									style={{ width: `${(b.below / students.length) * 100}%` }}
								/>
							</span>
						</button>
					))}
				</div>
			</fieldset>

			<div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
				<section className={`${card} p-5`}>
					<h2 className="font-semibold">
						{shown.length} {shown.length === 1 ? "student" : "students"}
						{subject !== null && ` below ${minimum} in ${subjects[subject][0]}`}
						<span className="ml-2 text-sm font-normal text-[#6b7280]">
							lowest average first
						</span>
					</h2>
					<div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
						{shown.map((s) => (
							<button
								type="button"
								key={s.id}
								aria-pressed={s.id === student?.id}
								aria-label={`${s.name}, average ${s.average.toFixed(1)}, ${riskName[s.risk]}`}
								onClick={() => setSelected(s.id)}
								className={`${tint[s.risk]} flex h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 text-[13px] transition-transform hover:-translate-y-0.5 aria-pressed:outline-3 aria-pressed:outline-[#0c1f40]`}
							>
								<Mark flag={riskMark[s.risk]} size={10} />
								<span className="truncate">{s.name.split(",")[0]}</span>
								<span className="ml-auto font-semibold tabular-nums">
									{Math.floor(s.average)}
								</span>
							</button>
						))}
					</div>
					{!shown.length && (
						<p className="text-sm text-[#6b7280]">
							No students match both filters.
						</p>
					)}
				</section>

				{student && <Detail student={student} />}
			</div>
		</>
	);
}

function Detail({ student }: { student: Student }) {
	return (
		<section
			className={`${card} p-5 lg:sticky lg:top-5`}
			aria-live="polite"
			aria-label="Selected student"
		>
			<div className="flex items-start justify-between gap-3">
				<h2 className="text-lg leading-snug font-semibold">{student.name}</h2>
				<span className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#cdcdcd] px-3 py-1 text-sm">
					<Mark flag={riskMark[student.risk]} /> {riskName[student.risk]}
				</span>
			</div>

			<h3 className="mt-4 text-sm font-semibold">Why</h3>
			<ul className="mt-1 space-y-1 text-sm">
				{student.reasons.map((r) => (
					<li key={r}>{r}</li>
				))}
			</ul>

			<h3 className="mt-5 text-sm font-semibold">Mock exam scores</h3>
			<SubjectScores scores={student.scores} />
		</section>
	);
}
