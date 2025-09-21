import * as d3 from "d3";
import { useEffect, useState, useRef } from "react";
import * as topojson from "topojson-client";

const USMap: React.FC = () => {
  const [states, setStates] = useState<any[]>([]);
  const [counties, setCounties] = useState<any[]>([]);
  const [selectedState, setSelectedState] = useState<any | null>(null);
  const [delimiterX, setDelimiterX] = useState<number | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const statesGRef = useRef<SVGGElement>(null);
  const countiesGRef = useRef<SVGGElement>(null);
  const clipRef = useRef<SVGRectElement>(null);

  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // Responsive resize
  useEffect(() => {
    const handleResize = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load states and counties
  useEffect(() => {
    d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json").then(
      (data: any) => {
        if (!data) return;
        const stateData = topojson.feature(data, data.objects.states) as any;
        const blacklistedStates = ["Alaska", "Hawaii"];
        setStates(
          stateData.features.filter(
            (f: any) =>
              f.properties.name && !blacklistedStates.includes(f.properties.name)
          )
        );
      }
    );

    d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json").then(
      (data: any) => {
        if (!data) return;
        const countyData = topojson.feature(data, data.objects.counties) as any;
        setCounties(countyData.features);
      }
    );
  }, []);

  const projection = d3
    .geoAlbersUsa()
    .scale(2000)
    .translate([dimensions.width / 2, dimensions.height / 2]);
  const path = d3.geoPath().projection(projection);

  // Manual state colors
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

  // Zoom effect
  useEffect(() => {
    if (!statesGRef.current || !svgRef.current) return;
    const gStates = d3.select(statesGRef.current);
    gStates.interrupt();

    const { width, height } = dimensions;

    if (!selectedState) {
      // Reset zoom
      gStates
        .transition()
        .duration(900)
        .attr("transform", `translate(0,0) scale(1)`);

      // Reset counties
      d3.select(countiesGRef.current).selectAll("path").remove();

      // Reset clip
      if (clipRef.current) clipRef.current.setAttribute("width", `${width}`);
      return;
    }

    // Compute selected state bounds
    const [[x0, y0], [x1, y1]] = path.bounds(selectedState);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const x = (x0 + x1) / 2;
    const y = (y0 + y1) / 2;

    // Zoom to fit left half of screen
    const scale = Math.min((width / 2) / (dx * 1.2), height / (dy * 1.2));
    const clampedScale = Math.min(scale, 20);
    const translate = [width / 4 - clampedScale * x, height / 2 - clampedScale * y];

    gStates
      .transition()
      .duration(900)
      .attr("transform", `translate(${translate[0]},${translate[1]}) scale(${clampedScale})`)
      .on("end", () => {
        // Draw counties
        if (!counties.length) return;
        const stateFips = selectedState.id.toString().padStart(2, "0");
        const filtered = counties.filter((c) =>
          c.id.toString().startsWith(stateFips)
        );
        const gCounties = d3.select(countiesGRef.current);
        gCounties.selectAll("path").remove();
        gCounties
          .selectAll("path")
          .data(filtered)
          .enter()
          .append("path")
          .attr("d", path)
          .attr("fill", "none")
          .attr("stroke", "#000")
          .attr("stroke-width", 0.6);

        // Set delimiter at right edge of zoomed state
        const margin = 50;
        setDelimiterX(clampedScale * x1 + translate[0] + margin);

        // Update clip to end slightly past rightmost point of selected state
        if (clipRef.current) {
          clipRef.current.setAttribute("x", "0");
          clipRef.current.setAttribute("y", "0");
          clipRef.current.setAttribute("width", `${x1 + margin / clampedScale}`);
          clipRef.current.setAttribute("height", `${height}`);
        }
      });
  }, [selectedState, path, dimensions, counties]);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
      >
        <defs>
          <clipPath id="dynamic-clip">
            <rect ref={clipRef} x={0} y={0} width={dimensions.width} height={dimensions.height} />
          </clipPath>
        </defs>

        <g
          ref={statesGRef}
          clipPath={selectedState ? "url(#dynamic-clip)" : undefined}
        >
          {states.map((feature, i) => {
            const isSelected = selectedState && feature.id === selectedState.id;
            const isOther = selectedState && !isSelected;

            return (
              <path
                key={i}
                d={path(feature) || ""}
                fill={
                  isSelected
                    ? stateColors[feature.properties.name] || "#ccc"
                    : isOther
                    ? "#eee"
                    : stateColors[feature.properties.name] || "#ccc"
                }
                stroke={isSelected ? "#000" : "#666"}
                strokeWidth={isSelected ? 1 : 0.5}
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedState(feature)}
              />
            );
          })}
          <g ref={countiesGRef}></g>
        </g>

        {/* Vertical delimiter */}
        {selectedState && delimiterX && (
          <line
            x1={delimiterX}
            y1={0}
            x2={delimiterX}
            y2={dimensions.height}
            stroke="#555"
            strokeWidth={2}
          />
        )}
      </svg>

      <div style={{ position: "absolute", top: 20, right: 20 }}>
        <button onClick={() => setSelectedState(null)}>Reset Zoom</button>
      </div>
    </div>
  );
};

export default USMap;
