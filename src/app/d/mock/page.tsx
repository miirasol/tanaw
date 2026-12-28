import { Inter } from "next/font/google";
import { MockScreen } from "@/components/mock-screen";
import { Shell } from "@/components/shell";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<Shell active="/d/mock">
				<MockScreen />
			</Shell>
		</div>
	);
}
