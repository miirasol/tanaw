import { MyStudentsScreen } from "@/components/my-students-screen";
import { Shell } from "@/components/shell";

export default function Page() {
	return (
		<Shell active="/d/students">
			<MyStudentsScreen />
		</Shell>
	);
}
