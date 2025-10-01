import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";
import { createContext, useContext, useEffect, useState } from "react";
import statesMetadata from "../data/statesMetadata.json";

interface GeoJSONContextType {
	stateData: FeatureCollection<Geometry, GeoJsonProperties> | null;
	countyData: FeatureCollection<Geometry, GeoJsonProperties> | null;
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

	return (
		<GeoJSONContext.Provider value={{ stateData, countyData }}>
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
