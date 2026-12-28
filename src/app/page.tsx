import Link from "next/link";

const styles = [
	[
		"/a",
		"A. Clean cards",
		"Like your friend's site: white, navy, rounded cards, pills.",
	],
	[
		"/b",
		"B. Big and plain-spoken",
		"Like solar-portfolio: large headline, soft bands, roomy.",
	],
	[
		"/c",
		"C. Workbench",
		"Different: pine sidebar, the whole exam shown as tiles.",
	],
	["/d", "D. A and C merged", "A’s clean look with C’s question tiles."],
];

export default function Page() {
	return (
		<main className="mx-auto max-w-xl px-6 py-20">
			<h1 className="text-3xl font-bold">Pick a style for Tanaw</h1>
			<ul className="mt-8 space-y-3">
				{styles.map(([href, name, about]) => (
					<li key={href}>
						<Link
							href={href}
							className="block rounded-xl border p-5 hover:bg-neutral-50"
						>
							<span className="font-semibold">{name}</span>
							<span className="block text-sm text-neutral-600">{about}</span>
						</Link>
					</li>
				))}
			</ul>
		</main>
	);
}
