import { DashboardScreen } from "@/components/dashboard-screen";
import { Shell } from "@/components/shell";

export default function Page() {
	return (
		<Shell active="/d/dashboard">
			<DashboardScreen />
		</Shell>
	);
}
