import Link from "next/link";
import type { ReactNode } from "react";
import { exam } from "@/lib/items";

const roles = [
	{
		name: "Student",
		soon: ["Practice"],
		links: [
			["/d/readiness", "My readiness"],
			["/d/mock", "Mock exam"],
		],
	},
	{
		name: "Faculty",
		soon: [],
		links: [
			["/d", "Item analysis"],
			["/d/questions", "Question bank"],
			["/d/suggestions", "AI suggestions"],
			["/d/students", "My students"],
		],
	},
	{
		name: "Program chair",
		soon: [],
		links: [["/d/dashboard", "Dashboard"]],
	},
] as const;

/** The sidebar and page area shared by every screen. */
export function Shell({
	active,
	children,
}: {
	active: (typeof roles)[number]["links"][number][0];
	children: ReactNode;
}) {
	const role =
		roles.find((r) => r.links.some(([href]) => href === active)) ?? roles[0];
	return (
		<div className="almanac" data-theme="almanac">
			<aside className="al-side">
				<span className="al-brand">Tanaw</span>
				<nav className="al-nav">
					{role.soon.map((name) => (
						<span key={name} className="al-link">
							{name}
						</span>
					))}
					{role.links.map(([href, name]) => (
						<Link
							key={href}
							href={href}
							aria-current={href === active ? "page" : undefined}
							className="al-link"
						>
							{name}
						</Link>
					))}
				</nav>
				<nav aria-label="View as" className="al-nav">
					<p>View as</p>
					{roles.map((r) => (
						<Link
							key={r.name}
							href={r.links[0][0]}
							aria-current={r === role ? "true" : undefined}
							className="al-link"
						>
							{r.name}
						</Link>
					))}
				</nav>
				<p className="al-foot">
					{exam.program}
					<br />
					Sample data only
				</p>
			</aside>

			<main className="al-main">{children}</main>
		</div>
	);
}
