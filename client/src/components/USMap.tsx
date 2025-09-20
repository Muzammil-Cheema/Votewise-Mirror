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

	const width = 2000;
	const height = 1000;

	const projection = d3
		.geoAlbersUsa()
		.scale(2000)
		.translate([width / 2, height / 2]);
	const path = d3.geoPath().projection(projection);

	const stateColors: Record<string, string> = {
		Alabama: "red",
		Arizona: "blue",
		Arkansas: "red",
		California: "blue",
		Colorado: "blue",
		Connecticut: "blue",
		Delaware: "blue",
		"District of Columbia": "blue",
		Florida: "red",
		Georgia: "red",
		Idaho: "red",
		Illinois: "red",
		Indiana: "red",
		Iowa: "red",
		Kansas: "red",
		Kentucky: "red",
		Louisiana: "red",
		Maine: "blue",
		Maryland: "blue",
		Massachusetts: "blue",
		Michigan: "blue",
		Minnesota: "blue",
		Mississippi: "red",
		Missouri: "red",
		Montana: "red",
		Nebraska: "red",
		Nevada: "red",
		"New Hampshire": "blue",
		"New Jersey": "blue",
		"New Mexico": "red",
		"New York": "blue",
		"North Carolina": "red",
		"North Dakota": "red",
		Ohio: "red",
		Oklahoma: "red",
		Oregon: "blue",
		Pennsylvania: "red",
		"Rhode Island": "blue",
		"South Carolina": "red",
		"South Dakota": "red",
		Tennessee: "red",
		Texas: "red",
		Utah: "red",
		Vermont: "blue",
		Virginia: "red",
		Washington: "blue",
		"West Virginia": "red",
		Wisconsin: "blue",
		Wyoming: "red",
	};


	return (
		<svg width={width} height={height}>
			{(states ?? []).map((feature: any, index: number) => (
				<path
					key={index}
					d={path(feature) || ""}
  					fill={stateColors[feature.properties.name] || "#ccc"}  // fallback gray
					stroke="#333"
					onClick={() => console.log("Clicked: ", feature.properties.name)}
				/>
			))}
		</svg>
	);
};

export default USMap;


// GUI 2, 3, 4, 5, 6 are about state level data and provisional ballots