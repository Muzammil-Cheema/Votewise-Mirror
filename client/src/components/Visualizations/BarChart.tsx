// UNFINISHED

import React, { useRef, useEffect } from "react";
import * as d3 from "d3";
import "./BarChart.css"

export type BarData = {
  label: string;      // X-axis category
  values: number[];   // One value per sub-bar in the bar group
  subLabels?: string[]; // Optional labels for sub-bars
};

export interface BarChartProps {
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  data: BarData[];
  colors?: string[];
  width?: number;
  height?: number;
  showSubBars?: boolean;
}

const BarChart: React.FC<BarChartProps> = ({
  title,
  xAxisLabel,
  yAxisLabel,
  data,
  colors = ["#252febff", "#f93816ff", "#16a34a", "#db2777"],
  width = 600,
  height = 400,
  showSubBars = false,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const margin = { top: 50, right: 20, bottom: 50, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous content

    // Scales
    const x0 = d3
      .scaleBand()
      .domain(data.map(d => d.label))
      .range([0, chartWidth])
      .padding(0.2);

    const x1 = d3
      .scaleBand()
      .domain(
        showSubBars
          ? d3.range(Math.max(...data.map(d => d.values.length))).map(String)
          : ["0"]
      )
      .range([0, x0.bandwidth()])
      .padding(0.05);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data.flatMap(d => d.values)) || 0])
      .nice()
      .range([chartHeight, 0]);

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // X Axis
    g.append("g")
      .attr("transform", `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(x0));

    // Y Axis
    g.append("g").call(d3.axisLeft(y));

    // Bars
    g.selectAll("g.bar-group")
      .data(data)
      .join("g")
      .attr("class", "bar-group")
      .attr("transform", d => `translate(${x0(d.label)},0)`)
      .selectAll("rect")
      .data(d =>
        showSubBars
          ? d.values.map((v, i) => ({ value: v, color: colors[i % colors.length] }))
          : [{ value: d.values[0], color: colors[0] }]
      )
      .join("rect")
      .attr("x", (_d, i) => (showSubBars ? x1(i.toString()) || 0 : 0))
      .attr("y", d => y(d.value))
      .attr("width", showSubBars ? x1.bandwidth() : x0.bandwidth())
      .attr("height", d => chartHeight - y(d.value))
      .attr("fill", d => d.color);

    // Title
    if (title) {
      svg
        .append("text")
        .attr("x", width / 2)
        .attr("y", margin.top / 2)
        .attr("text-anchor", "middle")
        .attr("font-weight", "bold")
        .text(title);
    }

    // Axis labels
    if (xAxisLabel) {
      svg
        .append("text")
        .attr("x", margin.left + chartWidth / 2)
        .attr("y", height - 5)
        .attr("text-anchor", "middle")
        .attr("font-weight", "bold")
        .text(xAxisLabel);
    }

    if (yAxisLabel) {
      svg
        .append("text")
        .attr("transform", `rotate(-90)`)
        .attr("x", -height / 2)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .attr("font-weight", "bold")
        .text(yAxisLabel);
    }
  }, [data, width, height, colors, showSubBars, title, xAxisLabel, yAxisLabel]);

  return <svg className="bar-chart" ref={svgRef} width={width} height={height}></svg>;
};

export default BarChart;
