import type {
	Feature,
	FeatureCollection,
	GeoJsonProperties,
	Geometry,
} from "geojson";
import type L from "leaflet";
import { useEffect, useState } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import { useTheme } from "../../contexts/ThemeContext";
import statesMetadata from "../../data/statesMetadata.json";

interface InteractiveMapProps {
	selectedState: string | null;
	setSelectedState?: React.Dispatch<React.SetStateAction<string | null>>;
	selectedCounty: string | null;
	setSelectedCounty?: React.Dispatch<React.SetStateAction<string | null>>;
}

const getStateFeature = (
	stateData: FeatureCollection<Geometry, GeoJsonProperties> | null,
	stateName: string,
) =>
	stateData?.features.find((feature) => feature.properties?.NAME === stateName);

const StateGeoJSON = ({
	stateData,
	setSelectedState,
	selectedState,
	setSelectedCounty,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	setSelectedState?: React.Dispatch<React.SetStateAction<string | null>>;
	selectedState: string | null;
	setSelectedCounty?: React.Dispatch<React.SetStateAction<string | null>>;
}) => {
	const map = useMap();

	const onEachFeature = (
		feature: Feature<Geometry, GeoJsonProperties>,
		layer: L.Layer,
	) => {
		if (feature.properties?.NAME === selectedState) {
			const geoJsonLayer = layer as L.GeoJSON;

			map.fitBounds(geoJsonLayer.getBounds(), {
				paddingTopLeft: [50, 50],
				paddingBottomRight: [50, 50],
				duration: 0.5,
				animate: true,
				easeLinearity: 0.5,
			});
		}

		layer.on({
			click: () => {
				const stateName = feature.properties?.NAME;
				if (stateName) {
					setSelectedCounty?.(null);
					setSelectedState?.(feature.properties?.NAME ?? null);

					const geoJsonLayer = layer as L.GeoJSON;
					if (geoJsonLayer.getBounds && setSelectedState) {
						map.fitBounds(geoJsonLayer.getBounds(), {
							paddingTopLeft: [650, 50],
							paddingBottomRight: [50, 50],
							duration: 0.5,
							animate: true,
							easeLinearity: 0.5,
						});
					}
				}
			},
		});
	};

	return (
		<GeoJSON
			data={stateData}
			onEachFeature={onEachFeature}
			style={(feature) => ({
				fillColor: "transparent",
				fillOpacity: 0,
				weight:
					(selectedState &&
						feature?.properties?.STATE ===
							getStateFeature(stateData, selectedState)?.properties?.STATE) ||
					statesMetadata.detailedStates.includes(
						feature?.properties?.NAME || "",
					)
						? 5
						: 1,
				color: "#666",
			})}
		/>
	);
};

const CountyGeoJSON = ({
	stateData,
	countyData,
	selectedState,
	selectedCounty,
	setSelectedCounty,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	countyData: FeatureCollection<Geometry, GeoJsonProperties>;
	selectedState: string | null;
	selectedCounty: string | null;
	setSelectedCounty?: React.Dispatch<React.SetStateAction<string | null>>;
}) => {
	const { theme } = useTheme();

	const onEachFeature = (
		feature: Feature<Geometry, GeoJsonProperties>,
		layer: L.Layer,
	) => {
		layer.on({
			click: () => {
				setSelectedCounty?.(feature.properties?.NAME ?? null);
			},
		});
	};

	return (
		<GeoJSON
			key={selectedState}
			data={countyData}
			filter={(feature) => {
				return (
					!!selectedState &&
					feature.properties?.STATE ===
						getStateFeature(stateData, selectedState)?.properties?.STATE &&
					statesMetadata.detailedStates.includes(selectedState ?? "")
				);
			}}
			onEachFeature={onEachFeature}
			style={(feature) => {
				const getCountyFeature = (county: string) =>
					countyData.features.find(
						(f) =>
							f.properties?.NAME === county &&
							f.properties?.STATE === feature?.properties?.STATE,
					);
				const isSelected =
					!!selectedCounty &&
					feature?.properties?.GEO_ID ===
						getCountyFeature(selectedCounty)?.properties?.GEO_ID;
				return {
					fillColor: isSelected
						? theme === "light"
							? "#000000"
							: "#ffffff"
						: "transparent",
					fillOpacity: isSelected ? 0.3 : 0,
					weight: 1,
					color: "#666",
				};
			}}
		/>
	);
};

const InteractiveMap = ({
	selectedState,
	setSelectedState,
	selectedCounty,
	setSelectedCounty,
}: InteractiveMapProps) => {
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
			.then((data: FeatureCollection<Geometry, GeoJsonProperties>) => {
				setStateData({
					...data,
					features: data.features.filter(
						(feature) =>
							!statesMetadata.blacklist.includes(feature.properties?.NAME),
					),
				}); // Exclude Puerto Rico
			})
			.catch((error) => {
				console.error("Failed to load states GeoJSON data:", error);
			});

		fetch("/geojson/gz_2010_us_500k_counties.json")
			.then((response) => response.json())
			.then((data: FeatureCollection<Geometry, GeoJsonProperties>) => {
				setCountyData(data);
			})
			.catch((error) => {
				console.error("Failed to load counties GeoJSON data:", error);
			});
	}, []);

	const { theme } = useTheme();

	return (
		<div className="overflow-hidden h-full flex-1 relative">
			<MapContainer
				center={[39.8283, -98.5795]}
				zoom={4}
				style={{ height: "100%", width: "100%" }}
				zoomControl={false}
				attributionControl={false}
			>
				<TileLayer
					url={
						theme === "light"
							? "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
							: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
					}
					attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
				/>
				{stateData && (
					<StateGeoJSON
						stateData={stateData}
						setSelectedState={setSelectedState}
						selectedState={selectedState}
						setSelectedCounty={setSelectedCounty}
					/>
				)}
				{countyData && stateData && selectedState && (
					<CountyGeoJSON
						stateData={stateData}
						countyData={countyData}
						selectedState={selectedState}
						selectedCounty={selectedCounty}
						setSelectedCounty={setSelectedCounty}
					/>
				)}
			</MapContainer>
		</div>
	);
};

export default InteractiveMap;
