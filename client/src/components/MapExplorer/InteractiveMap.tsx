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
	selectedState: Feature<Geometry, GeoJsonProperties> | null;
	setSelectedState: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
	selectedCounty: Feature<Geometry, GeoJsonProperties> | null;
	setSelectedCounty: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
}

const StateGeoJSON = ({
	stateData,
	setSelectedState,
	selectedState,
	setSelectedCounty,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	setSelectedState: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
	selectedState: Feature<Geometry, GeoJsonProperties> | null;
	setSelectedCounty: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
}) => {
	const map = useMap();

	const onEachFeature = (
		feature: Feature<Geometry, GeoJsonProperties>,
		layer: L.Layer,
	) => {
		layer.on({
			click: () => {
				const stateName = feature.properties?.NAME;
				if (stateName) {
					setSelectedCounty(null);
					setSelectedState(feature);

					const geoJsonLayer = layer as L.GeoJSON;
					if (geoJsonLayer.getBounds) {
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
					feature?.properties?.STATE === selectedState?.properties?.STATE ||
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
	countyData,
	selectedState,
	selectedCounty,
	setSelectedCounty,
}: {
	countyData: FeatureCollection<Geometry, GeoJsonProperties>;
	selectedState: Feature<Geometry, GeoJsonProperties> | null;
	selectedCounty: Feature<Geometry, GeoJsonProperties> | null;
	setSelectedCounty: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
}) => {
	const { theme } = useTheme();

	const onEachFeature = (
		feature: Feature<Geometry, GeoJsonProperties>,
		layer: L.Layer,
	) => {
		layer.on({
			click: () => {
				setSelectedCounty(feature);
			},
		});
	};

	return (
		<GeoJSON
			key={selectedState?.properties?.STATE}
			data={countyData}
			filter={(feature) => {
				return (
					feature.properties?.STATE === selectedState?.properties?.STATE &&
					statesMetadata.detailedStates.includes(
						selectedState?.properties?.NAME || "",
					)
				);
			}}
			onEachFeature={onEachFeature}
			style={(feature) => {
				const isSelected =
					feature?.properties?.GEO_ID === selectedCounty?.properties?.GEO_ID;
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
				{countyData && selectedState && (
					<CountyGeoJSON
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
