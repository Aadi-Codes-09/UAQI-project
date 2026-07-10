import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import { aqiColor, aqiLabel, formatNumber } from "@/lib/aqi";

interface Props {
  cityCode: string;
  geojson: GeoJSON.FeatureCollection;
  center: [number, number];
  zoom: number;
  layerOverlays: Record<string, GeoJSON.FeatureCollection | undefined>;
}

function FitBounds({ geojson }: { geojson: GeoJSON.FeatureCollection }) {
  const map = useMap();
  useEffect(() => {
    const layer = L.geoJSON(geojson as GeoJSON.GeoJsonObject);
    const b = layer.getBounds();
    if (b.isValid()) {
      map.fitBounds(b, { padding: [20, 20], animate: true, duration: 1 });
    }
  }, [geojson, map]);
  return null;
}

const LAYER_STYLE: Record<string, { color: string; radius: number; label: string }> = {
  institutions: { color: "#7dd3fc", radius: 6, label: "Schools / Hospitals" },
  industry: { color: "#a21caf", radius: 5, label: "Industrial" },
  construction: { color: "#eab308", radius: 5, label: "Construction" },
  thermal: { color: "#ef4444", radius: 4, label: "Thermal" },
  traffic: { color: "#f97316", radius: 5, label: "Traffic" },
  weather: { color: "#22c55e", radius: 6, label: "Weather" },
};

function PulsingMarker({ latlng, color, radius }: { latlng: L.LatLng; color: string; radius: number }) {
  const map = useMap();
  useEffect(() => {
    const pulsingIcon = L.divIcon({
      className: "pulsing-marker-container",
      html: `<div style="
        width: ${radius * 2}px; height: ${radius * 2}px;
        background: ${color};
        border-radius: 50%;
        box-shadow: 0 0 10px ${color}66, 0 0 20px ${color}33;
        animation: pulse-marker 2s ease-in-out infinite;
        position: relative;
      "><div style="
        position: absolute; inset: -4px;
        border-radius: 50%;
        background: ${color}33;
        animation: pulse-ring 2s ease-in-out infinite;
      "></div></div>`,
      iconSize: [radius * 2 + 8, radius * 2 + 8],
      iconAnchor: [radius + 4, radius + 4],
    });

    const marker = L.marker(latlng, { icon: pulsingIcon });
    marker.addTo(map);
    return () => { marker.remove(); };
  }, [map, latlng, color, radius]);
  return null;
}

export default function WardMap({ cityCode, geojson, center, zoom, layerOverlays }: Props) {
  const wardStyle = (feature?: GeoJSON.Feature) => {
    const aqi = (feature?.properties as { current_aqi?: number })?.current_aqi ?? 0;
    return {
      fillColor: aqiColor(aqi),
      fillOpacity: 0.55,
      color: "#0a0e1a",
      weight: 0.5,
    };
  };

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom
      zoomAnimation
      fadeAnimation
      markerZoomAnimation
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <FitBounds geojson={geojson} />
      <GeoJSON
        key={`wards-${cityCode}`}
        data={geojson as GeoJSON.GeoJsonObject}
        style={wardStyle}
        onEachFeature={(feature, layer) => {
          const p = feature.properties as {
            id: number;
            name: string;
            current_aqi: number;
            vulnerability_index: number;
            population: number;
          };
          layer.bindPopup(
            `<div style="min-width:180px">
              <div style="font-weight:600;font-size:13px;margin-bottom:4px">${p.name}</div>
              <div style="font-size:11px;color:#94a3b8">AQI: <b style="color:${aqiColor(p.current_aqi)}">${formatNumber(p.current_aqi)}</b> · ${aqiLabel(p.current_aqi)}</div>
              <div style="font-size:11px;color:#94a3b8">Vuln: ${formatNumber(p.vulnerability_index)} · Pop: ${formatNumber(p.population)}</div>
              <a href="/ward/${p.id}" style="color:#7dd3fc;font-size:11px;display:inline-block;margin-top:4px">Open detail →</a>
            </div>`
          );
          layer.on({
            mouseover: (e) => {
              const target = e.target as L.Path;
              target.setStyle({ fillOpacity: 0.85, weight: 1.5 });
              if (target.bringToFront) target.bringToFront();
            },
            mouseout: (e) => {
              const target = e.target as L.Path;
              target.setStyle({ fillOpacity: 0.55, weight: 0.5 });
            },
          });
        }}
      />
      {Object.entries(layerOverlays).map(([key, gj]) => {
        if (!gj) return null;
        const style = LAYER_STYLE[key] || { color: "#7dd3fc", radius: 5, label: key };
        return (
          <GeoJSON
            key={`layer-${key}`}
            data={gj as GeoJSON.GeoJsonObject}
            pointToLayer={(_feature, latlng) =>
              L.circleMarker(latlng, {
                radius: style.radius,
                color: style.color,
                fillColor: style.color,
                fillOpacity: 0.6,
                weight: 0.5,
              })
            }
            onEachFeature={(feature, lyr) => {
              const props = feature.properties as Record<string, unknown>;
              const summary = Object.entries(props)
                .slice(0, 4)
                .map(([k, v]) => `${k}: ${v}`)
                .join("<br/>");
              lyr.bindPopup(`<div style="font-size:11px;min-width:120px">
                <div style="font-weight:600;margin-bottom:4px;color:${style.color}">${style.label}</div>
                ${summary}
              </div>`);
            }}
          />
        );
      })}
    </MapContainer>
  );
}
