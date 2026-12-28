"use client";

import { useState } from "react";
import { type Flag, flagColor, flagName, type Item, items } from "@/lib/items";

// Each flag has its own shape, so it can be told apart without color.
export function Mark({ flag, size = 12 }: { flag: Flag; size?: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="-6 -6 12 12"
			aria-hidden="true"
			className="shrink-0"
		>
			<Shape flag={flag} />
		</svg>
	);
}

function Shape({ flag }: { flag: Flag }) {
	const fill = flagColor[flag];
	if (flag === "keep") return <circle r="5" fill={fill} />;
	if (flag === "revise") return <path d="M0-6 6 0 0 6-6 0Z" fill={fill} />;
	return <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill={fill} />;
}

const X = (difficulty: number) => 52 + difficulty * 572;
const Y = (discrimination: number) =>
	16 + ((0.7 - discrimination) / 0.85) * 344;

/** Every question placed by how hard it is and how well it separates students. */
export function ItemChart({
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
		<div className="relative">
			{/* biome-ignore lint/a11y/useSemanticElements: a chart is not a form fieldset */}
			<svg
				viewBox="0 0 640 410"
				className="w-full text-[11px]"
				role="group"
				aria-label="Item map"
			>
				<rect
					x={X(0)}
					y={Y(0.7)}
					width={X(1) - X(0)}
					height={Y(0.1) - Y(0.7)}
					fill="#e69a00"
					opacity="0.07"
				/>
				<rect
					x={X(0.3)}
					y={Y(0.7)}
					width={X(0.85) - X(0.3)}
					height={Y(0.3) - Y(0.7)}
					fill="#fff"
				/>
				<rect
					x={X(0.3)}
					y={Y(0.7)}
					width={X(0.85) - X(0.3)}
					height={Y(0.3) - Y(0.7)}
					fill="#0b8a0b"
					opacity="0.1"
				/>
				<rect
					x={X(0)}
					y={Y(0.1)}
					width={X(1) - X(0)}
					height={Y(-0.15) - Y(0.1)}
					fill="#d03b3b"
					opacity="0.1"
				/>
				<g fill="currentColor" opacity="0.6">
					{[0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => (
						<text key={v} x={X(v)} y={378} textAnchor="middle">
							{v * 100}%
						</text>
					))}
					{[0, 0.2, 0.4, 0.6].map((v) => (
						<text key={v} x={42} y={Y(v) + 4} textAnchor="end">
							{v.toFixed(1)}
						</text>
					))}
					<text x={X(0.5)} y={400} textAnchor="middle">
						Students who answered correctly (harder ← → easier)
					</text>
					<text
						transform={`translate(12 ${Y(0.27)}) rotate(-90)`}
						textAnchor="middle"
					>
						Discrimination
					</text>
					<text x={X(0.31)} y={Y(0.7) + 14}>
						Keep
					</text>
					<text x={X(0.01)} y={Y(0.7) + 14}>
						Revise
					</text>
					<text x={X(0.01)} y={Y(-0.15) - 8}>
						Discard
					</text>
				</g>
				<line
					x1={X(0)}
					x2={X(1)}
					y1={Y(0)}
					y2={Y(0)}
					stroke="currentColor"
					opacity="0.25"
				/>
				{items.map((item) => (
					// biome-ignore lint/a11y/useSemanticElements: a <button> cannot live inside an SVG
					<g
						key={item.no}
						transform={`translate(${X(item.difficulty)} ${Y(item.discrimination)})`}
						role="button"
						tabIndex={0}
						aria-label={`Question ${item.no}, ${item.topic}, ${flagName[item.flag]}`}
						aria-pressed={item.no === selected}
						opacity={shown === "all" || shown === item.flag ? 1 : 0.15}
						className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-current"
						onClick={() => onSelect(item.no)}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								onSelect(item.no);
							}
						}}
						onMouseEnter={() => setHover(item)}
						onMouseLeave={() => setHover(null)}
					>
						<circle
							r="12"
							fill="transparent"
							stroke={item.no === selected ? "currentColor" : "none"}
							strokeWidth="2"
						/>
						<g stroke="#fff" strokeWidth="1.5">
							<Shape flag={item.flag} />
						</g>
					</g>
				))}
			</svg>
			{hover && (
				<div
					className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white"
					style={{
						left: `${(X(hover.difficulty) / 640) * 100}%`,
						top: `${((Y(hover.discrimination) - 12) / 410) * 100}%`,
					}}
				>
					Q{hover.no} {hover.topic}: {Math.round(hover.difficulty * 100)}%
					correct, D {hover.discrimination.toFixed(2)}
				</div>
			)}
		</div>
	);
}

/** How many students picked each choice. */
export function Choices({ item, accent }: { item: Item; accent: string }) {
	return (
		<ul className="space-y-2.5">
			{item.choices.map((c) => (
				<li key={c.letter} className="text-sm">
					<div className="flex justify-between gap-3">
						<span className={c.correct ? "font-semibold" : ""}>
							{c.letter}. {c.text}
							{c.correct && (
								<span className="ml-1.5 text-xs whitespace-nowrap">
									(correct)
								</span>
							)}
						</span>
						<span className="tabular-nums">{c.share}%</span>
					</div>
					<div className="mt-1 h-1.5 rounded-full bg-current/10">
						<div
							className="h-full rounded-full"
							style={{
								width: `${c.share}%`,
								background: c.correct ? accent : "#9aa0a6",
							}}
						/>
					</div>
				</li>
			))}
		</ul>
	);
}
