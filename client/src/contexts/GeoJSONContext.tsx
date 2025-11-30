import {
	useGetJurisdictionBoundaries,
	useGetStateBoundaries,
} from "@api/votewise/boundary-controller/boundary-controller";
import type {
	Feature,
	FeatureCollection,
	GeoJsonProperties,
	Geometry,
} from "geojson";
import { createContext, useContext, useEffect, useState } from "react";
import states from "../data/states.json";

interface GeoJSONContextType {
	stateData: FeatureCollection<Geometry, GeoJsonProperties> | null;
	countyData: FeatureCollection<Geometry, GeoJsonProperties> | null;
	getStateFIPSCode: (state: string) => string | null;
	getCountiesInState: (
		state: string,
	) => FeatureCollection<Geometry, GeoJsonProperties> | null;
}

const GeoJSONContext = createContext<GeoJSONContextType | undefined>(undefined);

interface GeoJSONProviderProps {
	children: React.ReactNode;
}

export const GeoJSONProvider = ({ children }: GeoJSONProviderProps) => {
	const [stateData, setStateData] = useState<FeatureCollection<
		Geometry,
		GeoJsonProperties
	> | null>(null);
	const [countyData, setCountyData] = useState<FeatureCollection<
		Geometry,
		GeoJsonProperties
	> | null>(null);

	const { data } = useGetStateBoundaries();
	const stateBoundariesData = data as unknown as Feature[];
	useEffect(() => {
		if (stateBoundariesData) {
			const featureCollection: FeatureCollection<Geometry, GeoJsonProperties> =
				{
					type: "FeatureCollection",
					features: stateBoundariesData.filter((f) =>
						Object.keys(states.names).includes(f.properties?.STATE_ABBR ?? ""),
					) as unknown as Array<Feature>,
				};
			setStateData(featureCollection);
		}
	}, [stateBoundariesData]);

	const { data: jurisdictionBoundariesData } = useGetJurisdictionBoundaries({
		stateAbbrs: states.detailedStates.join(","),
	});
	useEffect(() => {
		if (jurisdictionBoundariesData) {
			const featureCollection: FeatureCollection<Geometry, GeoJsonProperties> =
				{
					type: "FeatureCollection",
					features: jurisdictionBoundariesData as unknown as Array<Feature>,
				};
			setCountyData(featureCollection);
		}
	}, [jurisdictionBoundariesData]);

	const getStateFIPSCode = (state: string) => {
		const stateInfo = stateData?.features.find(
			(s) => s.properties?.STATE_ABBR === state,
		);
		return stateInfo?.properties?.STATE ?? null;
	};

	const getCountiesInState = (
		state: string,
	): FeatureCollection<Geometry, GeoJsonProperties> | null => {
		const fips = getStateFIPSCode(state);
		if (!fips || !countyData) return null;
		return {
			...countyData,
			features: countyData.features.filter((c) => c.properties?.STATE === fips),
		};
	};

	return (
		<GeoJSONContext.Provider
			value={{ stateData, countyData, getStateFIPSCode, getCountiesInState }}
		>
			{children}
		</GeoJSONContext.Provider>
	);
};

export const useGeoJSON = (): GeoJSONContextType => {
	const context = useContext(GeoJSONContext);
	if (!context)
		throw new Error("useGeoJSON must be used within a GeoJSONProvider");
	return context;
};
