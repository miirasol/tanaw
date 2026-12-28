import { type Flag, flagName, type Item } from "@/lib/items";

// Pieces shared by every Tanaw screen. Styled in src/app/(tanaw)/almanac.css.

/** Hollow circle, half diamond, solid square: can be told apart without color. */
export function Sign({ flag }: { flag: Flag }) {
	return (
		<svg
			width="12"
			height="12"
			viewBox="-6 -6 12 12"
			aria-hidden="true"
			className="shrink-0"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
		>
			{flag === "keep" && <circle r="4" />}
			{flag === "revise" && (
				<>
					<path d="M0-5 5 0 0 5-5 0Z" />
					<path d="M0-5V5L-5 0Z" fill="currentColor" stroke="none" />
				</>
			)}
			{flag === "discard" && (
				<rect x="-4" y="-4" width="8" height="8" fill="currentColor" />
			)}
		</svg>
	);
}

export function Verdict({ flag, label }: { flag: Flag; label?: string }) {
	return (
		<span className="al-flag" data-flag={flag}>
			<Sign flag={flag} />
			{label ?? flagName[flag]}
		</span>
	);
}

/** The labelled facts beside a page title. Numbers are set in the figure face. */
export function Facts({ of }: { of: Record<string, string | number> }) {
	return (
		<dl className="al-facts">
			{Object.entries(of).map(([label, value]) => (
				<div key={label}>
					<dt>{label}</dt>
					<dd className={typeof value === "number" ? "al-num" : undefined}>
						{value}
					</dd>
				</div>
			))}
		</dl>
	);
}

/** How many students picked each choice. */
export function ChoiceBars({
	item,
	stacked,
}: {
	item: Item;
	stacked?: boolean;
}) {
	return (
		<ul className="al-choices" data-stacked={stacked || undefined}>
			{item.choices.map((c) => (
				<li key={c.letter} data-correct={c.correct || undefined}>
					<span>{c.letter}.</span>
					<span>
						{c.text}
						{c.correct && " (correct)"}
					</span>
					<span className="al-bar">
						<span style={{ width: `${c.share}%` }} />
					</span>
					<span className="al-num">{c.share}%</span>
				</li>
			))}
		</ul>
	);
}
