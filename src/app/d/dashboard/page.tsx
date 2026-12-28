import { Inter } from "next/font/google";
import { DashboardScreen } from "@/components/dashboard-screen";
import { Shell } from "@/components/shell";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<Shell active="/d/dashboard">
				<DashboardScreen />
			</Shell>
		</div>
	);
}
