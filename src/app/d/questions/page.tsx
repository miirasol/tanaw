import { QuestionBankScreen } from "@/components/question-bank-screen";
import { Shell } from "@/components/shell";

export default function Page() {
	return (
		<Shell active="/d/questions">
			<QuestionBankScreen />
		</Shell>
	);
}
