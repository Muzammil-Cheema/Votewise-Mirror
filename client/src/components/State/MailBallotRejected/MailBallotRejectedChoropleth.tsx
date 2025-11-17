import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import { useGetMailBallotsRejected } from "../../../api/votewise/state-controller/state-controller";
import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import Card from "../../Card";
import DataGuard from "../../DataGuard";
import InteractiveMap from "../../InteractiveMap";

interface MailBallotRejectedChoroplethProps {
	buckets?: number;
	color?: BrewerPaletteName;
	className?: string;
	state: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedChoropleth = ({
	className = "",
	color = "Purples",
	state,
}: MailBallotRejectedChoroplethProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected(state);

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(state)?.features.reduce<
		Record<string, number>
	>((acc, county) => {
		const match = data?.find(
			(item) =>
				item.fipsCode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);
		const totalReceived =
			(match?.totalCounted ?? 0) + (match?.totalRejected ?? 0);
		const totalRejected = match?.totalRejected ?? 0;
		const percent = totalReceived === 0 ? 0 : totalRejected / totalReceived;
		acc[county.properties?.GEO_ID ?? ""] = percent;
		return acc;
	}, {});

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		max: 0.05,
		showAboveMax: true,
		label: (num) => `${Math.round(num * 100)}%`,
	});

	return (
		<Card
			className={className}
			feature={
				<DataGuard
					isLoading={isLoading}
					error={error}
					dataLength={data?.length}
				>
					<InteractiveMap
						county={null}
						state={state}
						countyChoroplethData={countyChoroplethData}
						countyChoroplethColorScale={choroplethScale.apply}
						legend={choroplethScale.legend}
					/>
				</DataGuard>
			}
		/>
	);
};

export default MailBallotRejectedChoropleth;
