import * as d3 from "d3";
import { useEffect, useState } from "react";
import * as topojson from "topojson-client";
import type { Topology } from "topojson-specification";
import type { Feature, Geometry, GeoJsonProperties } from "geojson";
import React from "react";

const USMap: React.FC = () => {
	const [states, setStates] = useState<
		Feature<Geometry, GeoJsonProperties>[] | null
	>(null);
	const [counties, setCounties] = useState<
		Feature<Geometry, GeoJsonProperties>[] | null
	>(null);

	const [showCounties, setShowCounties] = useState(false);

	useEffect(() => {
		d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json").then(
			(rawData: unknown) => {
				if (!rawData) {
					console.error("Failed to load state map data.");
					return;
				}
				const data = rawData as Topology;
				const stateData = topojson.feature(data, data.objects.states);
				const blacklistedStates = [
					"Alaska",
					"Hawaii",
					"American Samoa",
					"Guam",
					"Commonwealth of the Northern Mariana Islands",
					"Puerto Rico",
					"United States Virgin Islands",
				];

				if (stateData.type !== "FeatureCollection") {
					console.error("Invalid state data format.");
					return;
				}
				setStates(
					stateData.features.filter(
						(f) =>
							f.properties?.name &&
							!blacklistedStates.includes(f.properties.name),
					),
				);
			},
		);

		d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json").then(
			(rawData: unknown) => {
				if (!rawData) {
					console.error("Failed to load county map data.");
					return;
				}
				const data = rawData as Topology;
				const countyData = topojson.feature(data, data.objects.counties);

				if (countyData.type !== "FeatureCollection") {
					console.error("Invalid county data format.");
					return;
				}
				setCounties(countyData.features);
			},
		);
	}, []);

	const width = 800;
	const height = 500;

	const projection = d3
		.geoAlbersUsa()
		.scale(1000)
		.translate([width / 2, height / 2]);
	const path = d3.geoPath().projection(projection);

	return (
		<>
			<button type="button" onClick={() => setShowCounties(!showCounties)}>
				{showCounties ? "Show States" : "Show Counties"}
			</button>
			<svg
				width={width}
				height={height}
				role="img"
				aria-label="Map of the United States"
			>
				{((showCounties ? counties : states) ?? []).map((feature) => (
					<React.Fragment key={feature.id}>
						{/** biome-ignore lint/a11y/noStaticElementInteractions: SVGs must be interactable. */}
						<path
							d={path(feature) || ""}
							fill="#ccc"
							stroke="#333"
							onClick={() => console.log("Clicked: ", feature)}
						/>
						{(() => {
							const [x, y] = path.centroid(feature); // centroid of the polygon
							return (
								<text
									x={x}
									y={y}
									textAnchor="middle"
									alignmentBaseline="central"
									fontSize="10"
									fill="black"
									pointerEvents="none" // don’t block clicks on the state
								>
									{feature.properties?.name}
								</text>
							);
						})()}
					</React.Fragment>
				))}
			</svg>
		</>
	);
};

export default USMap;
