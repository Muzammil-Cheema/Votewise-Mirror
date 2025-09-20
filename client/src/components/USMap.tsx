import * as d3 from "d3";
import { useEffect, useState } from "react";
import * as topojson from "topojson-client";
import type { Topology } from "topojson-specification";
import type { Feature, Geometry, GeoJsonProperties } from "geojson";

const USMap: React.FC = () => {
	const [states, setStates] = useState<
		Feature<Geometry, GeoJsonProperties>[] | null
	>(null);

	useEffect(() => {
		d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json").then(
			(rawData: unknown) => {
				if (!rawData) {
					console.error("Failed to load map data.");
					return;
				}
				const data = rawData as Topology;
				const stateData = topojson.feature(data, data.objects.states);
				const blacklistedStates = ["Alaska", "Hawaii"];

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
	}, []);

	const width = 800;
	const height = 500;

	const projection = d3
		.geoAlbersUsa()
		.scale(1000)
		.translate([width / 2, height / 2]);
	const path = d3.geoPath().projection(projection);

	return (
		<svg
			width={width}
			height={height}
			role="img"
			aria-label="Map of the United States"
		>
			{(states ?? []).map((feature) => (
				// biome-ignore lint/a11y/noStaticElementInteractions: SVGs need to be interactive
				<path
					key={feature.id}
					d={path(feature) || ""}
					fill="#ccc"
					stroke="#333"
					onClick={() => console.log("Clicked: ", feature)}
				/>
			))}
		</svg>
	);
};

export default USMap;
