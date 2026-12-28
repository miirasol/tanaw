import { Inter } from "next/font/google";
import { MyStudentsScreen } from "@/components/my-students-screen";
import { Shell } from "@/components/shell";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<Shell active="/d/students">
				<MyStudentsScreen />
			</Shell>
		</div>
	);
}
