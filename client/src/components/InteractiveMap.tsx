import type {
	Feature,
	FeatureCollection,
	GeoJsonProperties,
	Geometry,
} from "geojson";
import type L from "leaflet";
import type { JSX } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import { useGeoJSON } from "../contexts/GeoJSONContext";
import { useTheme } from "../contexts/ThemeContext";
import statesMetadata from "../data/statesMetadata.json";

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
	stateChoroplethData,
	stateChoroplethColorScale,
	onStateClick,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	setSelectedState?: React.Dispatch<React.SetStateAction<string | null>>;
	selectedState: string | null;
	setSelectedCounty?: React.Dispatch<React.SetStateAction<string | null>>;
	stateChoroplethData?: Record<string, number>;
	stateChoroplethColorScale?: (value: number) => string;
	onStateClick?: (stateName: string) => void;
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
				duration: 0,
				animate: false,
				easeLinearity: 0,
			});
		}

		layer.on({
			click: () => {
				const stateName = feature.properties?.NAME;
				onStateClick?.(stateName ?? "");
				if (stateName) {
					setSelectedCounty?.(null);
					setSelectedState?.(feature.properties?.NAME ?? null);

					const geoJsonLayer = layer as L.GeoJSON;
					if (geoJsonLayer.getBounds && setSelectedState) {
						map.fitBounds(geoJsonLayer.getBounds(), {
							paddingTopLeft: [50, 50],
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

	const getFillColor = (
		feature: Feature<Geometry, GeoJsonProperties> | undefined,
	) => {
		if (!feature) return "transparent";
		if (stateChoroplethData)
			return (
				stateChoroplethColorScale?.(
					feature?.properties?.GEO_ID
						? (stateChoroplethData?.[feature.properties.GEO_ID] ?? 0)
						: 0,
				) ?? "transparent"
			);
		if (statesMetadata.detailedStates.includes(feature?.properties?.NAME || ""))
			return "#888888";
		return "transparent";
	};
	const getFillOpacity = () => {
		if (stateChoroplethData) return 1;
		return 0.5;
	};

	return (
		<GeoJSON
			data={stateData}
			onEachFeature={onEachFeature}
			style={(feature) => ({
				fillColor: getFillColor(feature),
				fillOpacity: getFillOpacity(),
				weight: selectedState === feature?.properties?.NAME ? 5 : 0.5,
				color: "#666",
				outline: "none",
			})}
			pathOptions={{ interactive: true }}
		/>
	);
};

const CountyGeoJSON = ({
	stateData,
	countyData,
	selectedState,
	selectedCounty,
	setSelectedCounty,
	countyChoroplethData,
	countyChoroplethColorScale,
	onCountyClick,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	countyData: FeatureCollection<Geometry, GeoJsonProperties>;
	selectedState: string | null;
	selectedCounty: string | null;
	setSelectedCounty?: React.Dispatch<React.SetStateAction<string | null>>;
	countyChoroplethData?: Record<string, number>;
	countyChoroplethColorScale?: (value: number) => string;
	onCountyClick?: (countyName: string) => void;
}) => {
	const onEachFeature = (
		feature: Feature<Geometry, GeoJsonProperties>,
		layer: L.Layer,
	) => {
		if (feature.properties?.NAME) {
			layer.bindTooltip(`${feature.properties.NAME} County`, {
				permanent: false,
				direction: "auto",
			});
		}

		layer.on({
			click: () => {
				setSelectedCounty?.(feature.properties?.NAME ?? null);
				onCountyClick?.(feature.properties?.NAME ?? "");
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
				const isSelectedState =
					(selectedState &&
						feature?.properties?.STATE ===
							getStateFeature(stateData, selectedState)?.properties?.STATE) ||
					statesMetadata.detailedStates.includes(
						feature?.properties?.NAME || "",
					);

				const isSelectedCounty =
					!!selectedState && feature?.properties?.NAME === selectedCounty;

				return {
					fillColor:
						countyChoroplethColorScale?.(
							feature?.properties?.GEO_ID
								? (countyChoroplethData?.[feature.properties.GEO_ID] ?? 0)
								: 0,
						) ?? "transparent",
					fillOpacity:
						countyChoroplethData?.[feature?.properties.GEO_ID] != null ? 1 : 0,
					weight: isSelectedState && isSelectedCounty ? 5 : 1,
					color: "#666",
					outline: "none",
				};
			}}
			pathOptions={{ interactive: true }}
		/>
	);
};

interface InteractiveMapProps {
	style?: React.CSSProperties;
	className?: string;
	children?: React.ReactNode;
	selectedState: string | null;
	setSelectedState?: React.Dispatch<React.SetStateAction<string | null>>;
	selectedCounty: string | null;
	setSelectedCounty?: React.Dispatch<React.SetStateAction<string | null>>;
	stateChoroplethData?: Record<string, number>;
	stateChoroplethColorScale?: (value: number) => string;
	countyChoroplethData?: Record<string, number>;
	countyChoroplethColorScale?: (value: number) => string;
	onStateClick?: (stateName: string) => void;
	onCountyClick?: (countyName: string) => void;
	legend?: JSX.Element;
}

const InteractiveMap = ({
	style,
	className = "",
	children,
	selectedState,
	setSelectedState,
	selectedCounty,
	setSelectedCounty,
	stateChoroplethData,
	stateChoroplethColorScale,
	countyChoroplethData,
	countyChoroplethColorScale,
	onStateClick,
	onCountyClick,
	legend,
}: InteractiveMapProps) => {
	const { theme } = useTheme();
	const { stateData, countyData } = useGeoJSON();

	return (
		<div
			className={`overflow-hidden h-full flex-1 relative ${className}`}
			style={style}
		>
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
							? "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png"
							: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
					}
					attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
				/>
				{stateData && (
					<StateGeoJSON
						stateData={stateData}
						setSelectedState={setSelectedState}
						selectedState={selectedState}
						setSelectedCounty={setSelectedCounty}
						stateChoroplethData={stateChoroplethData}
						stateChoroplethColorScale={stateChoroplethColorScale}
						onStateClick={onStateClick}
					/>
				)}
				{countyData && stateData && selectedState && (
					<CountyGeoJSON
						stateData={stateData}
						countyData={countyData}
						selectedState={selectedState}
						selectedCounty={selectedCounty}
						setSelectedCounty={setSelectedCounty}
						countyChoroplethData={countyChoroplethData}
						countyChoroplethColorScale={countyChoroplethColorScale}
						onCountyClick={onCountyClick}
					/>
				)}
				<TileLayer
					url={
						theme === "light"
							? "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
							: "https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png"
					}
					pane="shadowPane"
					zIndex={650}
				/>
			</MapContainer>
			{children}
			{legend && (
				<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-445">
					{legend}
				</div>
			)}
		</div>
	);
};

export default InteractiveMap;
