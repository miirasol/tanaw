import { Verdict } from "@/components/parts";
import {
	type Flag,
	flagName,
	type Item,
	items,
	limits,
	outside,
} from "@/lib/items";

const percent = (share: number) => `${Math.round(share * 100)}%`;
const leastPicked = (item: Item) =>
	Math.min(...item.choices.filter((c) => !c.correct).map((c) => c.share));

/** The whole exam as a printed table. Figures that fail a rule are bold. */
export function ItemLedger({
	selected,
	onSelect,
	shown,
}: {
	selected: number;
	onSelect: (no: number) => void;
	shown: Flag | "all";
}) {
	return (
		<>
			<div className="al-scroll">
				<table className="al-table">
					<caption className="sr-only">All questions in exam order</caption>
					<thead>
						<tr>
							<th scope="col" className="al-fig">
								No.
							</th>
							<th scope="col">Topic</th>
							<th scope="col" className="al-fig">
								Correct
							</th>
							<th scope="col" className="al-fig">
								<span className="max-sm:sr-only">Discrimination</span>
								<span aria-hidden="true" className="sm:hidden">
									Discrim.
								</span>
							</th>
							<th scope="col" className="al-fig max-sm:hidden">
								Least picked
							</th>
							<th scope="col" className="al-verdict">
								Verdict
							</th>
						</tr>
					</thead>
					<tbody>
						{items.map((item) => {
							const out = outside(item);
							return (
								<tr
									key={item.no}
									data-on={item.no === selected || undefined}
									data-dim={
										(shown !== "all" && shown !== item.flag) || undefined
									}
								>
									<td className="al-fig">{item.no}</td>
									<td>
										<button
											type="button"
											aria-pressed={item.no === selected}
											aria-label={`Question ${item.no}, ${item.topic}, ${flagName[item.flag]}`}
											onClick={() => onSelect(item.no)}
										>
											{item.topic}
										</button>
									</td>
									<td className="al-fig" data-out={out.difficulty || undefined}>
										{percent(item.difficulty)}
									</td>
									<td
										className="al-fig"
										data-out={out.discrimination || undefined}
									>
										{item.discrimination.toFixed(2)}
									</td>
									<td
										className="al-fig max-sm:hidden"
										data-out={out.choices || undefined}
									>
										{leastPicked(item)}%
									</td>
									<td className="al-verdict">
										<Verdict flag={item.flag} />
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
			<p className="al-note">
				Bold figures miss the keep range: {percent(limits.hard)} to{" "}
				{percent(limits.easy)} correct, discrimination of{" "}
				{limits.keep.toFixed(2)} or higher, and every wrong choice picked by at
				least {limits.idle}%.
			</p>
		</>
	);
}
