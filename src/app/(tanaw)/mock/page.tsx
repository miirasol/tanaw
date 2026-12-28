import { MockScreen } from "@/components/mock-screen";
import { Shell } from "@/components/shell";

export default function Page() {
	return (
		<Shell active="/mock">
			<MockScreen />
		</Shell>
	);
}
