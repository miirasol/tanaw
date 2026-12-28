"use client";

import { useState } from "react";
import { Facts, Sign, Verdict } from "@/components/parts";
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
	// Keep the detail panel on a student who is still in the list.
	const student = shown.find((s) => s.id === selected) ?? shown[0];

	return (
		<>
			<header className="al-head">
				<h1>
					{count("high")} of {students.length} students would fail now
				</h1>
				<Facts
					of={{
						Program: exam.program,
						Exam: `${exam.name}, all subjects`,
						Date: exam.date,
					}}
				/>
			</header>
			<p className="al-rule">{riskRule}</p>

			<fieldset className="al-strip">
				<legend className="sr-only">Show students by weak subject</legend>
				<h2>Students below the {minimum} minimum, by subject</h2>
				<div className="al-subjects">
					{batch.map((b, i) => (
						<button
							type="button"
							key={b.code}
							title={b.name}
							aria-pressed={subject === i}
							aria-label={`${b.name}: ${b.below} students below ${minimum}`}
							onClick={() => setSubject(subject === i ? null : i)}
						>
							<span>{b.code}</span>
							<span className="al-num">{b.below}</span>
							<span className="al-meter">
								<span
									style={{ width: `${(b.below / students.length) * 100}%` }}
								/>
							</span>
						</button>
					))}
				</div>
			</fieldset>

			<div className="al-cols" data-wide>
				<section className="al-sheet">
					<fieldset className="al-filter">
						<legend className="sr-only">Show students by standing</legend>
						{(["all", ...risks] as const).map((r) => (
							<button
								type="button"
								key={r}
								data-flag={r === "all" ? undefined : riskMark[r]}
								aria-pressed={risk === r}
								onClick={() => setRisk(r)}
							>
								{r !== "all" && <Sign flag={riskMark[r]} />}
								{r === "all"
									? `All ${students.length}`
									: `${riskName[r]} ${count(r)}`}
							</button>
						))}
					</fieldset>
					<h2 className="al-count" aria-live="polite">
						{shown.length} {shown.length === 1 ? "student" : "students"}
						{subject !== null && ` below ${minimum} in ${subjects[subject][0]}`}
						, lowest average first
					</h2>
					{shown.length ? (
						<div className="al-scroll">
							<table className="al-table" data-long>
								<thead>
									<tr>
										<th scope="col">Student</th>
										{subjects.map(([code, name]) => (
											<th
												key={code}
												scope="col"
												title={name}
												className="al-fig max-sm:hidden"
											>
												{code}
											</th>
										))}
										<th scope="col" className="al-fig">
											Average
										</th>
										<th scope="col" className="al-verdict">
											Standing
										</th>
									</tr>
								</thead>
								<tbody>
									{shown.map((s) => (
										<tr key={s.id} data-on={s.id === student?.id || undefined}>
											<td>
												<button
													type="button"
													aria-pressed={s.id === student?.id}
													aria-label={`${s.name}, average ${s.average.toFixed(1)}, ${riskName[s.risk]}`}
													onClick={() => setSelected(s.id)}
												>
													{s.name}
												</button>
											</td>
											{subjects.map(([code], i) => (
												<td
													key={code}
													className="al-fig max-sm:hidden"
													data-out={s.scores[i] < minimum || undefined}
												>
													{s.scores[i]}
												</td>
											))}
											<td className="al-fig">{s.average.toFixed(1)}</td>
											<td className="al-verdict">
												<Verdict
													flag={riskMark[s.risk]}
													label={riskName[s.risk]}
												/>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p>No students match both filters.</p>
					)}
					<p className="al-note max-sm:hidden">
						Bold scores are below the {minimum} minimum.
					</p>
				</section>

				{student && <Detail student={student} />}
			</div>
		</>
	);
}

function Detail({ student }: { student: Student }) {
	return (
		<section
			className="al-panel al-stick"
			aria-live="polite"
			aria-label="Selected student"
		>
			<div className="al-detail-head">
				<h2>{student.name}</h2>
				<Verdict flag={riskMark[student.risk]} label={riskName[student.risk]} />
			</div>
			<h3>Why</h3>
			<ul>
				{student.reasons.map((r) => (
					<li key={r}>{r}</li>
				))}
			</ul>
			<h3>Mock exam scores</h3>
			<SubjectScores scores={student.scores} />
		</section>
	);
}
