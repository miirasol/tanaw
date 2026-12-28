import { Inter } from "next/font/google";
import { Shell } from "@/components/shell";
import { SuggestionsScreen } from "@/components/suggestions-screen";

const font = Inter({ subsets: ["latin"] });

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ q?: string }>;
}) {
	const { q } = await searchParams;
	return (
		<div className={font.className}>
			<Shell active="/d/suggestions">
				<SuggestionsScreen start={Number(q)} />
			</Shell>
		</div>
	);
}
