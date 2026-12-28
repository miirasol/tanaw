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

/** The navy sidebar and page area shared by every screen. */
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
		<div className="min-h-screen bg-white text-[#191615] lg:grid lg:grid-cols-[15rem_1fr]">
			<aside className="flex flex-col gap-8 bg-[#0c1f40] p-6 text-white lg:sticky lg:top-0 lg:h-screen">
				<span className="text-2xl font-bold">Tanaw</span>
				<nav className="flex flex-wrap gap-1 text-sm lg:flex-col">
					{role.soon.map((name) => (
						<span key={name} className="px-3 py-2 opacity-50">
							{name}
						</span>
					))}
					{role.links.map(([href, name]) => (
						<Link
							key={href}
							href={href}
							aria-current={href === active ? "page" : undefined}
							className="rounded-lg px-3 py-2 hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-[#0c1f40]"
						>
							{name}
						</Link>
					))}
				</nav>
				<nav aria-label="View as" className="text-sm lg:mt-auto">
					<p className="mb-1 px-3 text-xs opacity-75">View as</p>
					{roles.map((r) => (
						<Link
							key={r.name}
							href={r.links[0][0]}
							aria-current={r === role ? "true" : undefined}
							className="inline-block rounded-lg px-3 py-1.5 hover:bg-white/10 aria-[current=true]:bg-white/15 aria-[current=true]:font-semibold lg:block"
						>
							{r.name}
						</Link>
					))}
				</nav>
				<p className="px-3 text-xs opacity-75">
					{exam.program}
					<br />
					Sample data only
				</p>
			</aside>

			<main className="mx-auto w-full max-w-6xl min-w-0 p-5 lg:p-8">
				{children}
			</main>
		</div>
	);
}
