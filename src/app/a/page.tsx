import { Inter } from "next/font/google";
import { StyleA } from "@/components/style-a";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<StyleA />
		</div>
	);
}
