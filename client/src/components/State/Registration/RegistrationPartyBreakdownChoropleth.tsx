import { useGetRegistrationEAVSRegionsMap } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { getChoroplethScale, type Palette } from "@utils/Choropleth";

interface RegistrationPartyBreakdownChoroplethProps {
	palette?: Palette;
	className?: string;
	state: string;
}

// GUI-17. Display voter registration data
export const RegistrationPartyBreakdownChoropleth = ({
	palette = "YlGnBu",
	className = "",
	state,
}: RegistrationPartyBreakdownChoroplethProps) => {
	const { data, error, isLoading } = useGetRegistrationEAVSRegionsMap(state);

	const countyChoroplethData = data?.reduce<Record<string, number>>(
		(acc, item) => {
			if (item.fipsCode && item.ratio)
				acc[item.fipsCode.substring(0, 5)] = Math.min(item.ratio, 1);
			return acc;
		},
		{},
	);

	const min = countyChoroplethData
		? Math.min(...Object.values(countyChoroplethData))
		: 0;

	const choroplethScale = getChoroplethScale({
		palette,
		buckets: 5,
		min: Math.floor(min * 100) / 100,
		max: 1,
		label: (num) => `${Math.round(num * 100)}%`,
	});

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<InteractiveMap
					county={null}
					state={state}
					countyChoroplethData={countyChoroplethData}
					countyChoroplethColorScale={choroplethScale.apply}
					legend={choroplethScale.legend}
				/>
			</DataGuard>
		</Card>
	);
};
