import { Figtree } from "next/font/google";
import { StyleC } from "@/components/style-c";

const font = Figtree({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<StyleC />
		</div>
	);
}
