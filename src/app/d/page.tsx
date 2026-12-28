import { Inter } from "next/font/google";
import { StyleD } from "@/components/style-d";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<StyleD />
		</div>
	);
}
