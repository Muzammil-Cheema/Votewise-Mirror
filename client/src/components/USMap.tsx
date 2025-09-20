import * as d3 from "d3";
import { useEffect, useState } from "react";
import * as topojson from "topojson-client";

const USMap: React.FC = () => {
	const [states, setStates] = useState<any | null>(null);

	useEffect(() => {
		d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json").then(
			(data: any) => {
				if (!data) return;

				const stateData = topojson.feature(data, data.objects.states) as any;

				const blacklistedStates = ["Alaska", "Hawaii"];

				setStates(
					stateData.features.filter(
						(f: any) =>
							f.properties.name &&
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
		<svg width={width} height={height}>
			{(states ?? []).map((feature: any, index: number) => (
				<path
					key={index}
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
