import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { createMap } from "./mapBase.js";

/* Interactive map of popular destinations (gold) and hidden gems (green) */
export default function TravelMap({ places, selectedId, onSelect }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    const map = createMap(elRef.current);
    groupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => { map.remove(); };

  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.clearLayers();
    places.forEach((p) => {
      const icon = L.divIcon({
        className: `pin ${p.kind}${p.id === selectedId ? " sel" : ""}`,
        html: "<span></span>",
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });
      const tooltip = document.createElement("span");
      tooltip.textContent = p.name;
      L.marker([p.lat, p.lng], { icon, title: p.name, riseOnHover: true })
        .on("click", () => onSelect(p.id))
        .bindTooltip(tooltip, { direction: "top", offset: [0, -10] })
        .addTo(group);
    });
  }, [places, selectedId, onSelect]);

  useEffect(() => {
    const map = mapRef.current;
    const p = places.find((x) => x.id === selectedId);
    if (map && p) map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 7), { duration: 1.2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return <div ref={elRef} className="leaflet-host" />;
}
