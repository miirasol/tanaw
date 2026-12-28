import { Shell } from "@/components/shell";
import { SuggestionsScreen } from "@/components/suggestions-screen";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ q?: string }>;
}) {
	const { q } = await searchParams;
	return (
		<Shell active="/d/suggestions">
			<SuggestionsScreen start={Number(q)} />
		</Shell>
	);
}
