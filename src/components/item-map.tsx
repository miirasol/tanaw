"use client";

import { useState } from "react";
import { Sign } from "@/components/parts";
import { type Flag, flagName, type Item, items, limits } from "@/lib/items";

const top = 0.7;
const bottom = -0.15;
const x = (difficulty: number) => `${difficulty * 100}%`;
const y = (discrimination: number) =>
	`${((top - discrimination) / (top - bottom)) * 100}%`;

/** Every question placed by how hard it is and how well it separates students. */
export function ItemMap({
	selected,
	onSelect,
	shown,
}: {
	selected: number;
	onSelect: (no: number) => void;
	shown: Flag | "all";
}) {
	const [hover, setHover] = useState<Item | null>(null);
	return (
		<figure aria-label="Item map">
			<p className="al-axis-y">Discrimination</p>
			<div className="al-plot">
				<span className="al-zone" data-flag="revise">
					Revise
				</span>
				<span
					className="al-zone"
					data-flag="keep"
					style={{
						left: x(limits.hard),
						right: x(1 - limits.easy),
						top: 0,
						height: y(limits.keep),
					}}
				>
					Keep
				</span>
				<span
					className="al-zone"
					data-flag="discard"
					style={{ left: 0, right: 0, top: y(limits.discard), bottom: 0 }}
				>
					Discard
				</span>
				<span className="al-zero" style={{ top: y(0) }} />
				{[0, 0.2, 0.4, 0.6].map((v) => (
					<span key={v} className="al-tick-y al-num" style={{ top: y(v) }}>
						{v.toFixed(1)}
					</span>
				))}
				{items.map((item) => (
					<button
						type="button"
						key={item.no}
						className="al-point"
						data-flag={item.flag}
						data-dim={(shown !== "all" && shown !== item.flag) || undefined}
						style={{ left: x(item.difficulty), top: y(item.discrimination) }}
						aria-label={`Question ${item.no}, ${item.topic}, ${flagName[item.flag]}`}
						aria-pressed={item.no === selected}
						onClick={() => onSelect(item.no)}
						onMouseEnter={() => setHover(item)}
						onMouseLeave={() => setHover(null)}
						onFocus={() => setHover(item)}
						onBlur={() => setHover(null)}
					>
						<Sign flag={item.flag} />
					</button>
				))}
				{hover && (
					<span
						className="al-tip"
						style={{
							left: x(hover.difficulty),
							top: y(hover.discrimination),
							// Slides with the point so it never leaves the plot.
							transform: `translate(${-hover.difficulty * 100}%, calc(-100% - 16px))`,
						}}
					>
						Q{hover.no} {hover.topic}: {Math.round(hover.difficulty * 100)}%
						correct, D {hover.discrimination.toFixed(2)}
					</span>
				)}
			</div>
			<div className="al-ticks">
				{[0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => (
					<span key={v} className="al-tick-x al-num" style={{ left: x(v) }}>
						{v * 100}%
					</span>
				))}
			</div>
			<p className="al-axis-x">
				<span>Harder</span>
				<span>Students who answered correctly</span>
				<span>Easier</span>
			</p>
		</figure>
	);
}
