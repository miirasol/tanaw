import { Inter } from "next/font/google";
import { QuestionBankScreen } from "@/components/question-bank-screen";
import { Shell } from "@/components/shell";

const font = Inter({ subsets: ["latin"] });

export default function Page() {
	return (
		<div className={font.className}>
			<Shell active="/d/questions">
				<QuestionBankScreen />
			</Shell>
		</div>
	);
}
