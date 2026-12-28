import { Sign } from "@/components/parts";
import { minimum, subjects } from "@/lib/students";

/** One student's score in every subject, with the subject minimum marked. */
export function SubjectScores({ scores }: { scores: number[] }) {
	return (
		<>
			<ul className="al-scores">
				{subjects.map(([code, name], i) => {
					const score = scores[i];
					const low = score < minimum;
					return (
						<li key={code} data-flag={low ? "discard" : undefined}>
							<span>{name}</span>
							<span className="al-score al-num">
								{low && (
									<>
										<Sign flag="discard" />
										<span className="sr-only">Below minimum</span>
									</>
								)}
								{score}
							</span>
							<span className="al-meter">
								<span style={{ width: `${score}%` }} />
								<i style={{ left: `${minimum}%` }} />
							</span>
						</li>
					);
				})}
			</ul>
			<p className="al-note al-key">
				<i /> Subject minimum of {minimum}
			</p>
		</>
	);
}
