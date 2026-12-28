import { Schibsted_Grotesk } from "next/font/google";
import { StyleB } from "@/components/style-b";

const font = Schibsted_Grotesk({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<StyleB />
		</div>
	);
}
