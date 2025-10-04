import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";
import { createContext, useContext, useEffect, useState } from "react";
import statesMetadata from "../data/statesMetadata.json";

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

	useEffect(() => {
		fetch("/geojson/gz_2010_us_500k_states.json")
			.then((response) => response.json())
			.then((data: FeatureCollection<Geometry, GeoJsonProperties>) =>
				setStateData({
					...data,
					features: data.features.filter(
						(feature) =>
							!statesMetadata.blacklist.includes(feature.properties?.NAME),
					),
				}),
			)
			.catch((error) => console.error("Error fetching state data:", error));

		fetch("/geojson/gz_2010_us_500k_counties.json")
			.then((response) => response.json())
			.then((data) => setCountyData(data))
			.catch((error) => console.error("Error fetching county data:", error));
	}, []);

	const getStateFIPSCode = (state: string) => {
		const stateInfo = stateData?.features.find(
			(s) => s.properties?.NAME === state,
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
