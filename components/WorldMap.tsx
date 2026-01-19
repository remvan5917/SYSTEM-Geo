
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { CountryFeature } from '../types';

interface WorldMapProps {
  onSelectCountry: (feature: CountryFeature) => void;
  selectedId: string | null;
}

const WorldMap: React.FC<WorldMapProps> = ({ onSelectCountry, selectedId }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const svg = d3.select(svgRef.current);
    const container = d3.select(containerRef.current);
    
    // Clear existing
    container.selectAll("*").remove();

    const projection = d3.geoMercator()
      .scale(width / 6.5)
      .translate([width / 2, height / 1.6]);

    const path = d3.geoPath().projection(projection);

    // Graticule
    container.append("path")
      .attr("d", path(d3.geoGraticule()() as any))
      .attr("fill", "none")
      .attr("stroke", "rgba(0, 242, 255, 0.05)")
      .attr("stroke-width", 0.5);

    d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson")
      .then((data: any) => {
        const g = container.append("g");
        
        g.selectAll("path")
          .data(data.features)
          .enter()
          .append("path")
          .attr("d", path as any)
          .attr("class", "country")
          .attr("id", (d: any) => `c-${d.id}`)
          .attr("fill", "#0a0f1a")
          .attr("stroke", "#1e293b")
          .attr("stroke-width", 0.6)
          .style("transition", "fill 0.3s, stroke 0.3s")
          .on("mouseover", function() {
            d3.select(this).attr("fill", "#162033").attr("stroke", "#00f2ff");
          })
          .on("mouseout", function(event, d: any) {
             if (d.id !== selectedId) {
                d3.select(this).attr("fill", "#0a0f1a").attr("stroke", "#1e293b");
             }
          })
          .on("click", (event, d: any) => {
            onSelectCountry(d);
          });
      });

    const zoom = d3.zoom()
      .scaleExtent([0.5, 12])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
        container.selectAll(".country").style("stroke-width", 0.6 / event.transform.k);
      });

    svg.call(zoom as any);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      svg.attr("width", w).attr("height", h);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [onSelectCountry, selectedId]);

  useEffect(() => {
    if (!containerRef.current) return;
    d3.select(containerRef.current)
      .selectAll(".country")
      .attr("fill", (d: any) => d.id === selectedId ? "rgba(0, 242, 255, 0.15)" : "#0a0f1a")
      .attr("stroke", (d: any) => d.id === selectedId ? "#00f2ff" : "#1e293b")
      .attr("stroke-width", (d: any) => d.id === selectedId ? 1.5 : 0.6);
  }, [selectedId]);

  return (
    <div className="absolute inset-0 bg-[#010204] cursor-crosshair">
      <svg ref={svgRef} className="w-full h-full">
        <g ref={containerRef} />
      </svg>
    </div>
  );
};

export default WorldMap;
