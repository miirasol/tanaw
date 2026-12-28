import { Inter } from "next/font/google";
import { ReadinessScreen } from "@/components/readiness-screen";
import { Shell } from "@/components/shell";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<Shell active="/d/readiness">
				<ReadinessScreen />
			</Shell>
		</div>
	);
}
