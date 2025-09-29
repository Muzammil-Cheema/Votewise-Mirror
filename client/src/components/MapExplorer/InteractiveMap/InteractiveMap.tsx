import * as d3 from "d3";
import styled from 'styled-components';

import type { Feature, GeoJsonProperties, Geometry } from "geojson";
import React, { type Dispatch, useEffect, useState } from "react";
import * as topojson from "topojson-client";
import type { Topology } from "topojson-specification";
import statesMetadata from "../../../data/statesMetadata.json";
import "./InteractiveMap.css";
import Text from "../../elements/text";

interface InteractiveMapProps {
	selectedState: string | null;
	setSelectedState: Dispatch<React.SetStateAction<string | null>>;
	selectedCounty: string | null;
	setSelectedCounty: Dispatch<React.SetStateAction<string | null>>;
}

const InteractiveMap: React.FC<InteractiveMapProps> = ({
	selectedState,
	setSelectedState,
	selectedCounty,
	setSelectedCounty,
}) => {
	const [states, setStates] = useState<Feature<Geometry, GeoJsonProperties>[]>(
		[],
	);
	const [counties, setCounties] = useState<
		Feature<Geometry, GeoJsonProperties>[]
	>([]);

	const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });

	useEffect(() => {
		d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json").then(
			(rawData: unknown) => {
				if (!rawData) {
					console.error("Failed to load state map data.");
					return;
				}
				const data = rawData as Topology;
				const stateData = topojson.feature(data, data.objects.states);

				if (stateData.type !== "FeatureCollection") {
					console.error("Invalid state data format.");
					return;
				}
				setStates(
					stateData.features.filter(
						(f) =>
							f.properties?.name &&
							!statesMetadata.blacklist.includes(f.properties.name),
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

	const width = 1000;
	const height = 700;

	const projection = d3
		.geoAlbersUsa()
		.scale(1300)
		.translate([width / 2, height / 2]);
	const path = d3.geoPath().projection(projection);

	const getStateAbbreviation = (name: string) =>
		(statesMetadata.abbreviations as Record<string, string>)[name] || name;

	const zoomToFeature = (feature: Feature<Geometry, GeoJsonProperties>) => {
		const bounds = path.bounds(feature);
		const [[x0, y0], [x1, y1]] = bounds;

		const dx = x1 - x0;
		const dy = y1 - y0;
		const x = (x0 + x1) / 2;
		const y = (y0 + y1) / 2;
		const scale = Math.min(8, 0.9 / Math.max(dx / width, dy / height));
		const translate = [width / 2 - scale * x, height / 2 - scale * y];

		setTransform({ x: translate[0], y: translate[1], k: scale });
	};

	const resetZoom = () => {
		setTransform({ x: 0, y: 0, k: 1 });
		setSelectedState(null);
		setSelectedCounty(null);
	};

	const getCountiesForState = (state: string | number) =>
		counties.filter((county) => {
			// Counties have a state FIPS code in their ID (first 2 digits)
			const countyId = county.id?.toString();
			const stateIdStr = states
				.find((s) => s.properties?.name === state)
				?.id?.toString();
			return stateIdStr
				? countyId?.startsWith(stateIdStr.padStart(2, "0"))
				: false;
		});

	return (
		<div className="svg-container">
			{/* {selectedState && (
				<button type="button" onClick={resetZoom}>
					Back
				</button>
			)} */}

			<Top>
				<TitleContainer>
					<Text size="1.5rem" variant="transparent" fontWeight="100">
						Please select by
					</Text>
					<Text size="1.5rem" variant="school" fontWeight="100">
						States
					</Text>
				</TitleContainer>
				<Status>
					<Country>
						<Text size="1rem" variant="transparent" fontWeight="100">
							Country:
						</Text>
						<Text size="1rem" variant="normal" fontWeight="100">
							USA
						</Text>
					</Country>
					<State>

					</State>
					<County>

					</County>
				</Status>
			</Top>


			<svg
				viewBox={`0 0 ${width} ${height}`}
				preserveAspectRatio="xMidYMid meet"
				role="img"
				aria-label="Map of the United States"
			>
				<g
					transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}
				>
					{states.map((feature) => (
						<React.Fragment key={feature.id}>
							{/** biome-ignore lint/a11y/noStaticElementInteractions: SVGs must be interactable. */}
							<path
								d={path(feature) || ""}
								fill="#ccc"
								stroke="#333"
								onClick={() => {
									zoomToFeature(feature);
									setSelectedCounty(null);
									setSelectedState(feature.properties?.name ?? null);
								}}
							/>
							{selectedState !== feature.properties?.name &&
								(() => {
									const [x, y] = path.centroid(feature); // centroid of the polygon
									return (
										<text
											x={x}
											y={y}
											textAnchor="middle"
											alignmentBaseline="central"
											fontSize="10"
											fill="black"
											pointerEvents="none" // don't block clicks on the state
										>
											{getStateAbbreviation(feature.properties?.name)}
										</text>
									);
								})()}
						</React.Fragment>
					))}

					{selectedState &&
						getCountiesForState(selectedState).map((county) => (
							// biome-ignore lint/a11y/noStaticElementInteractions: SVGs must be interactable.
							<path
								key={county.id}
								d={path(county) || ""}
								fill={
									selectedCounty === county.properties?.name
										? "#ff8b94"
										: "#eee"
								}
								stroke="#666"
								strokeWidth="0.5"
								onClick={() => {
									setSelectedCounty(county.properties?.name ?? null);
								}}
							/>
						))}
				</g>
			</svg>
		</div>
	);
};

export default InteractiveMap;

const County = styled.div`
	
`

const State = styled.div`
	
`

const Country = styled.div`
	display: flex;
	gap: 0.3rem;
	margin-top: 5%;

	padding-right: 1rem;
`

const Status = styled.div`
	display: flex;
	flex-direction: column;
	padding-left: 1rem;
`

const Top = styled.div`
	display: flex;
	flex-direction: row;
	margin-bottom: 1rem;
`


const TitleContainer = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0;
  padding: 0;
  gap: 0.5rem; 
  margin-top: 0.5rem;
  width: 100%;



`;