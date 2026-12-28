import { Mark } from "@/components/item-parts";
import { minimum, subjects } from "@/lib/students";

/** One student's score in every subject, with the subject minimum marked. */
export function SubjectScores({ scores }: { scores: number[] }) {
	return (
		<>
			<ul className="mt-2 space-y-3">
				{subjects.map(([code, name], i) => {
					const score = scores[i];
					return (
						<li key={code} className="text-sm">
							<div className="flex justify-between gap-3">
								<span>{name}</span>
								<span className="flex items-center gap-1.5 tabular-nums">
									{score < minimum && (
										<>
											<Mark flag="discard" size={9} />
											<span className="sr-only">Below minimum</span>
										</>
									)}
									{score}
								</span>
							</div>
							<div className="relative mt-1 h-2 rounded-full bg-[#ececef]">
								<div
									className="h-full rounded-full bg-[#0c1f40]"
									style={{ width: `${score}%` }}
								/>
								<div
									className="absolute -top-0.5 h-3 w-0.5 bg-[#d03b3b] ring-1 ring-white"
									style={{ left: `${minimum}%` }}
								/>
							</div>
						</li>
					);
				})}
			</ul>
			<p className="mt-4 flex items-center gap-2 text-xs text-[#6b7280]">
				<span className="h-3 w-0.5 bg-[#d03b3b]" /> Subject minimum of {minimum}
			</p>
		</>
	);
}
