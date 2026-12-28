import { ReadinessScreen } from "@/components/readiness-screen";
import { Shell } from "@/components/shell";

export default function Page() {
	return (
		<Shell active="/readiness">
			<ReadinessScreen />
		</Shell>
	);
}
