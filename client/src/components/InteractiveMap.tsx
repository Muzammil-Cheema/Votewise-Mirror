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
import states from "../data/states.json";

const getStateFeature = (
	stateData: FeatureCollection<Geometry, GeoJsonProperties> | null,
	stateName: string,
) =>
	stateData?.features.find(
		(feature) => feature.properties?.STATE_ABBR === stateName,
	);

const StateGeoJSON = ({
	stateData,
	setState,
	state,
	setCounty,
	stateChoroplethData,
	stateChoroplethColorScale,
	onStateClick,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	setState?: React.Dispatch<React.SetStateAction<string | null>>;
	state: string | null;
	setCounty?: React.Dispatch<React.SetStateAction<string | null>>;
	stateChoroplethData?: Record<string, number>;
	stateChoroplethColorScale?: (value: number) => string;
	onStateClick?: (stateProperties: GeoJsonProperties) => void;
}) => {
	const map = useMap();

	const onEachFeature = (
		feature: Feature<Geometry, GeoJsonProperties>,
		layer: L.Layer,
	) => {
		if (feature.properties?.STATE_ABBR === state) {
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
				const stateAbbr = feature.properties?.STATE_ABBR;
				onStateClick?.(feature.properties);
				if (stateAbbr) {
					setCounty?.(null);
					setState?.(stateAbbr ?? null);

					const geoJsonLayer = layer as L.GeoJSON;
					if (geoJsonLayer.getBounds && setState) {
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
		if (states.detailed.includes(feature?.properties?.STATE_ABBR || ""))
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
				weight: state === feature?.properties?.STATE_ABBR ? 5 : 0.5,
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
	state,
	county,
	setCounty,
	countyChoroplethData,
	countyChoroplethColorScale,
	onCountyClick,
}: {
	stateData: FeatureCollection<Geometry, GeoJsonProperties>;
	countyData: FeatureCollection<Geometry, GeoJsonProperties>;
	state: string | null;
	county: string | null;
	setCounty?: React.Dispatch<React.SetStateAction<string | null>>;
	countyChoroplethData?: Record<string, number>;
	countyChoroplethColorScale?: (value: number) => string;
	onCountyClick?: (countyProperties: GeoJsonProperties) => void;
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
				setCounty?.(feature.properties?.NAME ?? null);
				onCountyClick?.(feature.properties);
			},
		});
	};

	return (
		<GeoJSON
			key={state}
			data={countyData}
			filter={(feature) =>
				feature.properties?.STATE ===
				getStateFeature(stateData, state ?? "")?.properties?.STATE
			}
			onEachFeature={onEachFeature}
			style={(feature) => {
				const stateFeature = getStateFeature(stateData, state ?? "");
				const isState =
					stateFeature?.properties?.STATE === feature?.properties?.STATE;
				const isCounty = !!state && feature?.properties?.NAME === county;

				const fips = feature?.properties?.GEO_ID.split("US")[1];

				return {
					fillColor:
						countyChoroplethColorScale?.(
							feature?.properties?.GEO_ID
								? (countyChoroplethData?.[fips] ?? 0)
								: 0,
						) ?? "transparent",
					fillOpacity: countyChoroplethData?.[fips] != null ? 1 : 0,
					weight: isState && isCounty ? 5 : 1,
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
	state: string | null;
	setState?: React.Dispatch<React.SetStateAction<string | null>>;
	county: string | null;
	setCounty?: React.Dispatch<React.SetStateAction<string | null>>;
	stateChoroplethData?: Record<string, number>;
	stateChoroplethColorScale?: (value: number) => string;
	countyChoroplethData?: Record<string, number>;
	countyChoroplethColorScale?: (value: number) => string;
	onStateClick?: (stateProperties: GeoJsonProperties) => void;
	onCountyClick?: (countyProperties: GeoJsonProperties) => void;
	legend?: JSX.Element;
}

export const InteractiveMap = ({
	style,
	className = "",
	children,
	state,
	setState,
	county,
	setCounty,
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
						setState={setState}
						state={state}
						setCounty={setCounty}
						stateChoroplethData={stateChoroplethData}
						stateChoroplethColorScale={stateChoroplethColorScale}
						onStateClick={onStateClick}
					/>
				)}
				{countyData && stateData && state && (
					<CountyGeoJSON
						stateData={stateData}
						countyData={countyData}
						state={state}
						county={county}
						setCounty={setCounty}
						countyChoroplethData={countyChoroplethData}
						countyChoroplethColorScale={countyChoroplethColorScale}
						onCountyClick={onCountyClick}
					/>
				)}
				{children}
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
			{legend && (
				<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-445">
					{legend}
				</div>
			)}
		</div>
	);
};
